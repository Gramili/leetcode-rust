//! Table-driven tests: šest primera za istu funkciju. Gola petlja stane na
//! prvom i ne kaže koji je, poseban test po primeru kaže sve uz više koda,
//! a tabela sa nazivom i spiskom neslaganja kaže sve u jednom testu.
//!
//! Svi redovi tabele moraju da budu istog oblika. Slučaj koji traži nešto
//! drugo ne može tiho da se doda:
//!
//! ```compile_fail,E0308
//! type Case = (&'static str, Option<u32>);
//! const CASES: &[Case] = &[("45m", Some(45)), ("90", "nema jedinice")];
//! ```

pub mod bare_loop;
pub mod named_table;
pub mod one_each;

#[cfg(test)]
mod tests {
    use super::{bare_loop, named_table, one_each};
    use std::cell::RefCell;
    use std::panic::{UnwindSafe, catch_unwind};
    use std::process::Command;

    type Minutes = fn(&str) -> Option<u32>;
    const TEXTS: [&str; 6] = ["45m", "1h30m", "", "90", "30m1h", "2h"];
    const WANT: [Option<u32>; 6] = [Some(45), Some(90), None, None, None, Some(120)];

    // Izdanja funkcije sa stranice, od prvog do ispravnog.

    fn number_only(text: &str) -> Option<u32> {
        text.trim_end_matches(['h', 'm']).parse().ok()
    }

    fn last_letter(text: &str) -> Option<u32> {
        let unit = text.chars().last().unwrap();
        let number: u32 = text[..text.len() - 1].parse().ok()?;
        match unit {
            'm' => Some(number),
            'h' => Some(number * 60),
            _ => None,
        }
    }

    fn split_at_h(text: &str) -> Option<u32> {
        let (hours, rest) = text.split_once('h').unwrap_or(("0", text));
        let rest = rest.trim_end_matches('m');
        Some(hours.parse::<u32>().ok()? * 60 + rest.parse::<u32>().ok()?)
    }

    fn unit_forgotten(text: &str) -> Option<u32> {
        match text.strip_suffix('h') {
            Some(hours) => Some(hours.parse::<u32>().ok()? * 60),
            None => split_at_h(text),
        }
    }

    fn correct(text: &str) -> Option<u32> {
        if !text.ends_with(['h', 'm']) {
            return None;
        }
        unit_forgotten(text)
    }

    /// Poruka o panici, ili `None` ako je test prošao.
    fn message(run: impl FnOnce() + UnwindSafe) -> Option<String> {
        let why = catch_unwind(run).err()?;
        Some(match why.downcast::<String>() {
            Ok(text) => *text,
            Err(why) => why.downcast_ref::<&str>().unwrap().to_string(),
        })
    }

    fn separate(minutes: Minutes) -> [Option<String>; 6] {
        [
            one_each::minutes_only,
            one_each::hours_and_minutes,
            one_each::empty_text,
            one_each::no_unit,
            one_each::wrong_order,
            one_each::hours_only,
        ]
        .map(|test| message(|| test(minutes)))
    }

    /// Šta svako izdanje vraća: ovo su primeri u padajućem spisku.
    #[test]
    fn versions() {
        let all = |f: Minutes| TEXTS.map(|t| catch_unwind(|| f(t)).map_err(|_| "panika"));
        let ok = |v: [Option<u32>; 6]| v.map(Ok);
        assert_eq!(all(correct), ok(WANT));
        let split = [Some(45), Some(90), None, Some(90), None, None];
        assert_eq!(all(split_at_h), ok(split));
        let unit = [Some(45), Some(90), None, Some(90), None, Some(120)];
        assert_eq!(all(unit_forgotten), ok(unit));
        let number = [Some(45), None, None, Some(90), None, Some(2)];
        assert_eq!(all(number_only), ok(number));
        let mut last = ok([Some(45), None, None, None, None, Some(120)]);
        last[2] = Err("panika");
        assert_eq!(all(last_letter), last);
    }

    #[test]
    fn page_example() {
        assert_eq!(
            message(|| bare_loop::test_minutes(split_at_h)).unwrap(),
            "assertion `left == right` failed\n  left: Some(90)\n right: None"
        );
        let failed = separate(split_at_h).map(|m| m.is_some());
        assert_eq!(failed, [false, false, false, true, false, true]);
        assert_eq!(
            message(|| named_table::test_minutes(split_at_h)).unwrap(),
            "palo: 2\nbez jedinice: \"90\" je Some(90), treba None\n\
             samo sati: \"2h\" je None, treba Some(120)"
        );
    }

    #[test]
    fn correct_version_passes_everywhere() {
        assert_eq!(message(|| bare_loop::test_minutes(correct)), None);
        assert_eq!(message(|| named_table::test_minutes(correct)), None);
        assert_eq!(separate(correct), [const { None }; 6]);
    }

    /// Panika u trećem redu odnese i neslaganje koje je već zapisano.
    #[test]
    fn panic_loses_the_list() {
        let text = message(|| named_table::test_minutes(last_letter)).unwrap();
        assert_eq!(text, "called `Option::unwrap()` on a `None` value");
        let failed = separate(last_letter).map(|m| m.is_some());
        assert_eq!(failed, [false, true, true, false, false, false]);
    }

    /// Oblik iz „Dublje“: panika jednog slučaja postaje red u spisku.
    #[test]
    fn caught_panic_keeps_the_list() {
        let mut failed = Vec::new();
        for (text, want) in TEXTS.into_iter().zip(WANT) {
            match catch_unwind(|| last_letter(text)) {
                Ok(got) if got == want => {}
                Ok(got) => failed.push(format!("{text:?} je {got:?}")),
                Err(_) => failed.push(format!("{text:?}: panika")),
            }
        }
        assert_eq!(failed, ["\"1h30m\" je None", "\"\": panika"]);
    }

    thread_local! {
        static SCRIPT: RefCell<[u8; 6]> = const { RefCell::new([0; 6]) };
    }

    /// Vraća ono što piše u rasporedu: 0 tačno, 1 pogrešno, 2 panika.
    fn scripted(text: &str) -> Option<u32> {
        let i = TEXTS.iter().position(|t| *t == text).unwrap();
        match SCRIPT.with_borrow(|s| s[i]) {
            0 => WANT[i],
            1 => Some(7),
            _ => panic!("kvar"),
        }
    }

    /// Svih 729 rasporeda: petlja javi prvi, posebni testovi sve, a tabela
    /// sve ako nema panike, inače samo nju.
    #[test]
    fn all_outcomes() {
        for n in 0..729 {
            let script = [1, 3, 9, 27, 81, 243].map(|p| (n / p % 3) as u8);
            SCRIPT.set(script);
            let bad = script.iter().filter(|s| **s > 0).count();
            assert_eq!(separate(scripted).iter().flatten().count(), bad);

            let first = script.iter().find(|s| **s > 0);
            let seen = message(|| bare_loop::test_minutes(scripted));
            assert_eq!(seen.is_some(), bad > 0);
            assert_eq!(seen.is_some_and(|m| m == "kvar"), first == Some(&2));

            let seen = message(|| named_table::test_minutes(scripted));
            match seen {
                None => assert_eq!(bad, 0),
                Some(text) if script.contains(&2) => assert_eq!(text, "kvar"),
                Some(text) => {
                    assert!(text.starts_with(&format!("palo: {bad}\n")));
                    assert_eq!(text.lines().count(), bad + 1);
                }
            }
        }
    }

    /// Prevede kod kao pravi test program i vrati ceo njegov ispis.
    fn harness(name: &str, code: &str, args: &[&str]) -> String {
        let dir = std::env::temp_dir().join(format!("pat_table_{}_{name}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let (source, program) = (dir.join("t.rs"), dir.join("t"));
        std::fs::write(&source, code).unwrap();
        let done = Command::new("rustc")
            .args(["--test", "--edition", "2021", "-A", "warnings", "-o"])
            .args([&program, &source])
            .output()
            .unwrap();
        let out = Command::new(&program).args(args).output();
        std::fs::remove_dir_all(&dir).unwrap();
        let why = String::from_utf8_lossy(&done.stderr);
        assert!(done.status.success(), "{why}");
        String::from_utf8(out.unwrap().stdout).unwrap()
    }

    const SPLIT: &str = "fn minutes(text: &str) -> Option<u32> {
        let (hours, rest) = text.split_once('h').unwrap_or((\"0\", text));
        let rest = rest.trim_end_matches('m');
        Some(hours.parse::<u32>().ok()? * 60 + rest.parse::<u32>().ok()?)
    }";

    /// Iste datoteke pod pravim `#[test]`: broj reda i zbirni red ispisa.
    #[test]
    fn real_test_programs() {
        let one = "#[test] fn table() { test_minutes(minutes) }";
        let bare = format!("{}{SPLIT}{one}", include_str!("bare_loop.rs"));
        let out = harness("bare", &bare, &[]);
        assert!(out.contains("t.rs:18:9"), "{out}");
        assert!(out.contains("0 passed; 1 failed"), "{out}");

        let table = format!("{}{SPLIT}{one}", include_str!("named_table.rs"));
        let out = harness("table", &table, &[]);
        assert!(out.contains("palo: 2\nbez jedinice: "), "{out}");
        assert!(out.contains("0 passed; 1 failed"), "{out}");

        let mut each = format!("{}{SPLIT}", include_str!("one_each.rs"));
        for name in [
            "minutes_only",
            "hours_and_minutes",
            "empty_text",
            "no_unit",
            "wrong_order",
            "hours_only",
        ] {
            each += &format!("#[test] fn test_{name}() {{ {name}(minutes) }}\n");
        }
        let out = harness("each", &each, &[]);
        assert!(out.contains("test test_no_unit ... FAILED"), "{out}");
        assert!(out.contains("4 passed; 2 failed"), "{out}");
        let out = harness("filter", &each, &["no_unit"]);
        assert!(out.contains("0 passed; 1 failed"), "{out}");
        assert!(out.contains("5 filtered out"), "{out}");
    }

    /// Ispis ide uz pad, pa naziv odštampan pre poziva preživi paniku.
    #[test]
    fn printed_name_survives_panic() {
        let code = "#[test] fn table() {
            for name in [\"sati i minuti\", \"prazan tekst\", \"bez jedinice\"] {
                println!(\"{name}\");
                assert!(name != \"prazan tekst\" || None::<u32>.unwrap() > 0);
            }
        }
        #[test] fn quiet() { println!(\"ne vidi se\"); }";
        let out = harness("print", code, &[]);
        assert!(out.contains("sati i minuti\nprazan tekst\n"), "{out}");
        assert!(!out.contains("bez jedinice") && !out.contains("ne vidi se"));
    }

    /// Red po slučaju, a svaki je ipak poseban `#[test]`.
    macro_rules! cases {
        ($($name:ident: $text:expr => $want:expr;)*) => {
            $(#[test]
            fn $name() {
                assert_eq!(correct($text), $want);
            })*
        };
    }

    cases! {
        minutes_only: "45m" => Some(45);
        no_unit: "90" => None;
        hours_only: "2h" => Some(120);
    }
}
