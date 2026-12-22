//! Event sourcing: bodovi kupca kao jedan broj, kao broj uz dnevnik izmena, i kao
//! zbir zapisanih događaja, sa snimkom međuzbira i bez njega.

pub mod audit;
pub mod events;
pub mod only_state;
pub mod snapshot;

#[cfg(test)]
mod tests {
    use super::{audit, events, only_state, snapshot};
    use events::{Change, Event, Rule};
    use std::collections::HashMap;

    /// Početni primer: pon kupi 1200, uto kupi 800, sre vrati 700, čet troši 5, pet kupi 300.
    const WEEK: [(u8, Change); 5] = [
        (0, Change::Bought(1200)),
        (1, Change::Bought(800)),
        (2, Change::Returned(700)),
        (3, Change::Spent(5)),
        (4, Change::Bought(300)),
    ];

    fn by_state(week: &[(u8, Change)]) -> i32 {
        let mut account = only_state::Account::default();
        for &(_, what) in week {
            let what = match what {
                Change::Bought(x) => only_state::Change::Bought(x),
                Change::Returned(x) => only_state::Change::Returned(x),
                Change::Spent(x) => only_state::Change::Spent(x),
            };
            account.apply(what).unwrap();
        }
        account.points
    }

    fn by_audit(week: &[(u8, Change)]) -> audit::Account {
        let mut account = audit::Account::default();
        for &(day, what) in week {
            match what {
                Change::Bought(x) => account.buy(day, x),
                Change::Returned(x) => account.give_back(day, x),
                Change::Spent(x) => account.spend(x).unwrap(),
            }
        }
        account
    }

    fn by_events(week: &[(u8, Change)]) -> events::Account {
        let mut account = events::Account::new(Rule::Old);
        for &(day, what) in week {
            account.record(Event { day, what }).unwrap();
        }
        account
    }

    fn by_snapshot(week: &[(u8, Change)]) -> snapshot::Account {
        let mut account = snapshot::Account::new(snapshot::Rule::Old);
        for &(day, what) in week {
            let what = match what {
                Change::Bought(x) => snapshot::Change::Bought(x),
                Change::Returned(x) => snapshot::Change::Returned(x),
                Change::Spent(x) => snapshot::Change::Spent(x),
            };
            account.record(snapshot::Event { day, what });
        }
        account
    }

    #[test]
    fn page_example() {
        assert_eq!(by_state(&WEEK), 18);
        // Dnevnik nema trošenje, pa se razilazi sa stanjem i u petak i u četvrtak.
        let audited = by_audit(&WEEK);
        assert_eq!((audited.points, audited.on_day(4)), (18, 23));
        assert_eq!((audited.on_day(3), audited.log.len()), (20, 3));
        let mut account = by_events(&WEEK);
        assert_eq!((account.now(), account.on_day(3)), (18, 15));
        account.rule = Rule::Fixed;
        assert_eq!((account.now(), account.on_day(3)), (11, 8));
        // Snimak posle trećeg: sada se čitaju 2 događaja, a posle ispravke pravila svih 5.
        let mut fast = by_snapshot(&WEEK);
        assert_eq!((fast.now(), fast.on_day(3)), ((18, 2), (15, 1)));
        assert_eq!(fast.on_day(0), (12, 1));
        fast.rule = snapshot::Rule::Fixed;
        assert_eq!((fast.now(), fast.on_day(3)), ((11, 5), (8, 4)));
    }

    /// Dve različite nedelje ostave isti broj, pa broj ne može da kaže koja je bila.
    #[test]
    fn same_number_two_histories() {
        let other = [(0, Change::Bought(1800))];
        assert_eq!(by_state(&WEEK), by_state(&other));
    }

    /// Sva rešenja daju isto stanje, a snimak isto što i pun račun, za svaki dan i pravilo.
    #[test]
    fn all_agree() {
        let mut seed = 7u64;
        let mut next = |n: u64| {
            seed = seed * 48271 % 2147483647;
            seed % n
        };
        for _ in 0..2000 {
            let (mut week, mut have) = (vec![], 0);
            for day in 0..next(8) as u8 {
                for _ in 0..next(3) {
                    let x = 1 + next(3000) as i32;
                    let what = match next(3) {
                        0 => Change::Returned(x),
                        1 if have > 0 => Change::Spent(1 + x % have),
                        _ => Change::Bought(x),
                    };
                    have += events::effect(what, Rule::Old);
                    week.push((day, what));
                }
            }
            let (mut slow, mut fast) = (by_events(&week), by_snapshot(&week));
            assert_eq!(slow.now(), by_state(&week));
            assert_eq!(slow.now(), by_audit(&week).points);
            for fixed in [false, true] {
                if fixed {
                    slow.rule = Rule::Fixed;
                    fast.rule = snapshot::Rule::Fixed;
                }
                assert_eq!(slow.now(), fast.now().0);
                for day in 0..7 {
                    assert_eq!(slow.on_day(day), fast.on_day(day).0);
                }
            }
        }
    }

    /// Odbijen zahtev ne ostavlja događaj.
    #[test]
    fn refused_request_is_not_an_event() {
        let mut account = by_events(&WEEK);
        let what = Change::Spent(19);
        assert!(account.record(Event { day: 5, what }).is_err());
        assert_eq!(account.now(), 18);
        assert!(by_audit(&WEEK).spend(19).is_err());
        let mut state = only_state::Account { points: 18 };
        assert!(state.apply(only_state::Change::Spent(19)).is_err());
    }

    /// Odluka je doneta po starom pravilu, pa ispravka može da spusti stanje ispod nule.
    #[test]
    fn fixed_rule_can_go_below_zero() {
        let week = [
            (0, Change::Bought(1000)),
            (1, Change::Returned(1000)),
            (2, Change::Spent(6)),
        ];
        let mut account = by_events(&week);
        assert_eq!(account.now(), 4);
        account.rule = Rule::Fixed;
        assert_eq!(account.now(), -6);
    }

    /// Snimak bez oznake pravila bi posle ispravke dao pogrešan zbir.
    #[test]
    fn snapshot_of_the_old_rule_is_wrong() {
        let fast = by_snapshot(&WEEK);
        let old = fast.snapshot.as_ref().unwrap();
        let rest: i32 = WEEK[old.seen..]
            .iter()
            .map(|&(_, what)| events::effect(what, Rule::Fixed))
            .sum();
        assert_eq!(old.points + rest, 18);
        assert_ne!(old.points + rest, 11);
    }

    /// Slanje u obradi događaja se pri ponovnom računanju ponovi; posle odluke se ne ponovi.
    #[test]
    fn replay_must_not_send_again() {
        let list = WEEK.map(|(day, what)| Event { day, what });
        let mut sent = 0;
        let mut careless = |list: &[Event]| {
            for event in list {
                if let Change::Spent(_) = event.what {
                    sent += 1;
                }
            }
        };
        careless(&list);
        careless(&list);
        assert_eq!(sent, 2);
        let mut sent = 0;
        let mut account = events::Account::new(Rule::Old);
        for event in list {
            let done = account.record(event).is_ok();
            if done && matches!(event.what, Change::Spent(_)) {
                sent += 1;
            }
        }
        assert_eq!((account.now(), account.now(), sent), (18, 18, 1));
    }

    /// Stari zapis nema mesto kupovine: prevodi se pri čitanju, a ne prepisuje.
    #[test]
    fn old_shape_is_translated_when_read() {
        fn strict(line: &str) -> Option<(i32, &str)> {
            let (total, place) = line.split_once(';')?;
            Some((total.parse().ok()?, place))
        }
        fn read(line: &str) -> Option<(i32, &str)> {
            strict(line).or_else(|| Some((line.parse().ok()?, "nepoznato")))
        }
        let stored = ["1200", "800", "300;telefon"];
        assert_eq!(stored.iter().filter_map(|l| strict(l)).count(), 1);
        let all: Vec<_> = stored.iter().filter_map(|l| read(l)).collect();
        assert_eq!(
            all,
            [(1200, "nepoznato"), (800, "nepoznato"), (300, "telefon")]
        );
    }

    /// Ime stoji van događaja, pa se briše bez diranja istorije.
    #[test]
    fn personal_data_lives_outside_events() {
        let account = by_events(&WEEK);
        let mut names = HashMap::from([(7, "Mira")]);
        names.remove(&7);
        assert_eq!((names.get(&7), account.now()), (None, 18));
    }
}
