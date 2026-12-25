//! Two-phase commit: prenos novca između dve banke, svaka sa svojom bazom.
//! Dve izmene zaredom, dogovor u dve faze čiji koordinator odluku samo pamti,
//! i isti dogovor sa odlukom zapisanom na disku.

pub mod no_record;
pub mod one_by_one;
pub mod recorded;

#[cfg(test)]
mod tests {
    use super::{no_record, one_by_one, recorded};

    /// Mesta za pad: posle prvog odgovora, posle oba, posle odluke, i posle
    /// prve izmene. Poslednje bez pada.
    const CRASHES: [Option<u32>; 5] = [Some(0), Some(1), Some(2), Some(3), None];

    fn first(crash: Option<u32>, a: u32, b: u32, max: u32, amount: i32) -> (u32, u32) {
        let mut t = one_by_one::Transfer {
            from: one_by_one::Account { balance: a, max: a },
            to: one_by_one::Account { balance: b, max },
            power: one_by_one::Power { left: crash },
        };
        let _ = t.run(amount);
        (t.from.balance, t.to.balance)
    }

    /// Stanja i koja banka je ostala zaključana.
    type End = (u32, u32, bool, bool);

    fn second(crash: Option<u32>, a: u32, b: u32, max: u32, amount: i32) -> End {
        let account = |balance, max| no_record::Account {
            balance,
            max,
            promised: None,
        };
        let mut t = no_record::Transfer {
            from: account(a, a),
            to: account(b, max),
            power: no_record::Power { left: crash },
        };
        let _ = t.run(amount);
        let locks = (t.from.promised.is_some(), t.to.promised.is_some());
        (t.from.balance, t.to.balance, locks.0, locks.1)
    }

    fn transfer(crash: Option<u32>, a: u32, b: u32, max: u32) -> recorded::Transfer {
        let account = |balance, max| recorded::Account {
            balance,
            max,
            promised: None,
        };
        recorded::Transfer {
            from: account(a, a),
            to: account(b, max),
            record: vec![],
            power: recorded::Power { left: crash },
        }
    }

    fn balances(t: &recorded::Transfer) -> (u32, u32) {
        (t.from.balance, t.to.balance)
    }

    /// Primer sa stranice: pad posle prve izmene.
    #[test]
    fn page_example() {
        assert_eq!(first(Some(3), 1000, 500, 1000, 300), (700, 500));
        assert_eq!(
            second(Some(3), 1000, 500, 1000, 300),
            (700, 500, false, true)
        );
        let mut t = transfer(Some(3), 1000, 500, 1000);
        assert!(t.run(1, 300).is_err());
        assert_eq!((balances(&t), t.to.promised), ((700, 500), Some((1, 300))));
        t.recover();
        assert_eq!((balances(&t), t.to.promised), ((700, 800), None));
    }

    /// Sva mesta za pad: ishod prva dva rešenja, kao u tabeli na stranici.
    #[test]
    fn every_crash_in_the_first_two() {
        let one = CRASHES.map(|c| first(c, 1000, 500, 1000, 300));
        let old = (1000, 500);
        assert_eq!(one, [old, old, old, (700, 500), (700, 800)]);
        let two = CRASHES.map(|c| second(c, 1000, 500, 1000, 300));
        assert_eq!(
            two,
            [
                (1000, 500, true, false),
                (1000, 500, true, true),
                (1000, 500, true, true),
                (700, 500, false, true),
                (700, 800, false, false),
            ]
        );
    }

    /// Sa zapisom: posle oporavka obe banke su izmenjene ili nijedna, ništa
    /// nije zaključano, a ponovljen oporavak ne menja ništa.
    #[test]
    fn recorded_is_all_or_nothing() {
        for crash in CRASHES {
            for (max, amount) in [(1000, 300), (700, 300), (2000, 1001)] {
                let mut t = transfer(crash, 1000, 500, max);
                let _ = t.run(1, amount);
                t.recover();
                let end = balances(&t);
                let done = t.record.contains(&1);
                // Potvrđeno je tačno kad B pristane, a pad nije pre odluke.
                let early = matches!(crash, Some(0 | 1));
                assert_eq!(done, max == 1000 && !early);
                assert_eq!(end, if done { (700, 800) } else { (1000, 500) });
                assert!(t.from.promised.is_none() && t.to.promised.is_none());
                t.recover();
                assert_eq!(balances(&t), end);
            }
        }
    }

    /// Odbijanje: ni jedno rešenje ne menja ništa, i ništa ne ostaje
    /// zaključano kad pada nema.
    #[test]
    fn refusal_changes_nothing() {
        for (max, amount) in [(700, 300), (2000, 1001)] {
            assert_eq!(first(None, 1000, 500, max, amount), (1000, 500));
            assert_eq!(
                second(None, 1000, 500, max, amount),
                (1000, 500, false, false)
            );
        }
    }

    /// „Da“ na obično pitanje prestane da važi čim neko treći uplati.
    #[test]
    fn a_question_is_not_a_promise() {
        let mut asked = one_by_one::Account {
            balance: 500,
            max: 1000,
        };
        assert!(asked.after(300).is_some());
        assert!(asked.change(201));
        assert!(!asked.change(300));

        let mut promised = recorded::Account {
            balance: 500,
            max: 1000,
            promised: None,
        };
        assert!(promised.prepare(1, 300));
        // Treći mora da sačeka, pa obećanje i dalje važi.
        assert!(!promised.prepare(2, 201));
        promised.finish(true);
        assert_eq!(promised.balance, 800);
    }

    /// Figura u „Dublje“: banka koja sama poništi posle isteka roka, a
    /// odluka je bila „potvrdi“.
    #[test]
    fn giving_up_alone_breaks_the_transfer() {
        let mut t = transfer(Some(3), 1000, 500, 1000);
        assert!(t.run(1, 300).is_err());
        t.to.finish(false);
        t.recover();
        assert_eq!(balances(&t), (700, 500));
    }
}
