//! #[expect] instead of #[allow]: dve funkcije napisane unapred, pa
//! upozorenje da ih niko ne zove. Utišano sa `allow`, sa jednim `expect`
//! za ceo fajl, i sa po jednim `expect` za svaku funkciju.
//!
//! Upozorenje nema broj greške, pa doktest ispod ima par. Očekivanje koje
//! se nije ispunilo, ovde pretvoreno u grešku:
//!
//! ```compile_fail
//! #![deny(unfulfilled_lint_expectations)]
//! #[expect(unused_variables, reason = "još se ne koristi")]
//! let days = 10;
//! assert_eq!(days, 10);
//! ```
//!
//! Isti program kad promenljivu zaista niko ne koristi:
//!
//! ```
//! #![deny(unfulfilled_lint_expectations)]
//! #[expect(unused_variables, reason = "još se ne koristi")]
//! let days = 10;
//! ```
//!
//! Zabrana sa `forbid` ne može da se ublaži ni očekivanjem:
//!
//! ```compile_fail,E0453
//! #![forbid(dead_code)]
//! #[expect(dead_code)]
//! fn late_fee() {}
//! fn main() {}
//! ```

pub mod allow;
pub mod expect_file;
pub mod expect_item;

#[cfg(test)]
mod tests {
    use super::{allow, expect_file, expect_item};
    use std::collections::HashMap;
    use std::path::{Path, PathBuf};
    use std::process::Command;
    use std::{env, fs};

    const NAMES: [&str; 2] = ["late_fee", "discount"];
    const UNFULFILLED: &str = "warning: this lint expectation is unfulfilled";

    /// Radni folder koji nestane na kraju testa.
    struct Dir(PathBuf);

    impl Dir {
        fn new(name: &str) -> Dir {
            let name = format!("pat_expect_lint_{}_{name}", std::process::id());
            let path = env::temp_dir().join(name);
            fs::create_dir_all(&path).unwrap();
            Dir(path)
        }

        /// Pusti alat nad tekstom; vraća da li je prošlo i šta je rekao.
        fn run(&self, tool: &str, code: &str, flags: &[&str]) -> (bool, String) {
            fs::write(self.0.join("fees.rs"), code).unwrap();
            let done = Command::new(tool)
                .current_dir(&self.0)
                .args(["--edition", "2021", "--emit", "metadata", "fees.rs"])
                .args(flags)
                .output()
                .unwrap();
            let text = String::from_utf8(done.stderr).unwrap();
            (done.status.success(), text)
        }

        fn lib(&self, code: &str) -> String {
            let (ok, text) = self.run("rustc", code, &["--crate-type", "lib"]);
            assert!(ok, "{text}");
            text
        }
    }

    impl Drop for Dir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    fn read(file: &str) -> String {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        fs::read_to_string(root.join("src").join(file)).unwrap()
    }

    /// Koje funkcije zove `total`: [late_fee, discount].
    type Calls = [bool; 2];

    fn with_calls(code: &str, calls: Calls) -> String {
        let mut sum = String::from("    invoice.net");
        if calls[0] {
            sum += " + late_fee(invoice)";
        }
        if calls[1] {
            sum += " - discount(invoice)";
        }
        let new = code.replace("    invoice.net\n", &format!("{sum}\n"));
        assert_eq!(new == code, calls == [false; 2]);
        new
    }

    fn never_used(text: &str, name: &str) -> bool {
        text.contains(&format!("warning: function `{name}` is never used"))
    }

    /// Redovi na kojima stoji oznaka čije se očekivanje nije ispunilo.
    fn unfulfilled(text: &str) -> Vec<usize> {
        let lines: Vec<&str> = text.lines().collect();
        let at = |pair: &[&str]| -> Option<usize> {
            (pair[0] == UNFULFILLED).then(|| pair[1].split(':').nth(1).unwrap().parse().unwrap())
        };
        lines.windows(2).filter_map(at).collect()
    }

    /// Prolazi kroz verzije onako kako ih prolazi stranica: oznaka se stavi
    /// samo gde u verziji 1 treba, a skine se kad prevodilac kaže da je
    /// suvišna. O upozorenjima odlučuje pravi `rustc`. Vraća koliko je
    /// poziva nestalo, i koliko ih je prevodilac prijavio.
    fn history(
        dir: &Dir,
        seen: &mut HashMap<String, String>,
        file: &str,
        versions: &[Calls],
    ) -> (usize, usize) {
        let mut code: Vec<String> = read(file).lines().map(str::to_string).collect();
        // Oznake koje u verziji 1 nemaju razlog nisu ni napisane.
        if versions[0] == [true; 2] {
            code.retain(|line| !line.starts_with("#!["));
        }
        for (name, called) in NAMES.iter().zip(versions[0]) {
            let at = code
                .iter()
                .position(|l| l.starts_with(&format!("fn {name}")))
                .unwrap();
            if called && code[at - 1].starts_with("#[") {
                code.remove(at - 1);
            }
        }
        let (mut lost, mut reported) = (0, 0);
        for (i, &calls) in versions.iter().enumerate() {
            let text = with_calls(&(code.join("\n") + "\n"), calls);
            let said = seen.entry(text).or_insert_with_key(|text| dir.lib(text));
            for (k, name) in NAMES.iter().enumerate() {
                if i > 0 && versions[i - 1][k] && !calls[k] {
                    lost += 1;
                    reported += usize::from(never_used(said, name));
                }
            }
            for line in unfulfilled(said).into_iter().rev() {
                assert!(code[line - 1].contains("[expect("));
                code.remove(line - 1);
            }
        }
        (lost, reported)
    }

    const NONE: Calls = [false, false];
    const LATE: Calls = [true, false];
    const OFF: Calls = [false, true];
    const BOTH: Calls = [true, true];

    /// Svi primeri sa stranice, redom: allow, expect za fajl, expect uz
    /// svaku funkciju.
    #[test]
    fn page_example() {
        let dir = Dir::new("page");
        let mut seen = HashMap::new();
        let mut all = |versions: &[Calls]| {
            ["allow.rs", "expect_file.rs", "expect_item.rs"]
                .map(|file| history(&dir, &mut seen, file, versions))
        };
        assert_eq!(all(&[NONE, LATE, OFF]), [(1, 0), (1, 0), (1, 1)]);
        assert_eq!(all(&[NONE, BOTH, OFF]), [(1, 0), (1, 1), (1, 1)]);
        assert_eq!(all(&[LATE, NONE]), [(1, 1), (1, 0), (1, 1)]);
        assert_eq!(all(&[NONE, LATE, BOTH]), [(0, 0); 3]);
        assert_eq!(all(&[NONE, OFF, LATE, NONE]), [(2, 0), (2, 0), (2, 2)]);
    }

    /// Sve istorije od tri verzije. `expect` uz funkciju prijavi svaki
    /// izgubljen poziv, a pravila za druga dva su ona po kojima radi slika.
    #[test]
    fn every_history() {
        let dir = Dir::new("every");
        let mut seen = HashMap::new();
        let four = [NONE, LATE, OFF, BOTH];
        for a in four {
            for b in four {
                for c in four {
                    let v = [a, b, c];
                    let mut lost = [0, 0, 0];
                    for i in 1..3 {
                        for k in 0..2 {
                            if v[i - 1][k] && !v[i][k] {
                                lost[2] += 1;
                                lost[0] += usize::from(a[k]);
                                lost[1] += usize::from(v[..i].contains(&BOTH));
                            }
                        }
                    }
                    let files = ["allow.rs", "expect_file.rs", "expect_item.rs"];
                    for (file, reported) in files.into_iter().zip(lost) {
                        let got = history(&dir, &mut seen, file, &v);
                        assert_eq!(got, (lost[2], reported), "{file} {v:?}");
                    }
                }
            }
        }
    }

    /// Iznosi sa slike: osnovica 1000, deset dana kašnjenja.
    #[test]
    fn page_totals() {
        let dir = Dir::new("totals");
        let code = read("expect_item.rs");
        for (calls, want) in [(NONE, 1000), (LATE, 1050), (OFF, 980), (BOTH, 1030)] {
            let main = format!(
                "{}\nfn main() {{ assert_eq!(total(&Invoice {{ net: 1000, days_late: 10 }}), {want}); }}\n",
                with_calls(&code, calls)
            );
            fs::write(dir.0.join("main.rs"), main).unwrap();
            let done = Command::new("rustc")
                .current_dir(&dir.0)
                .args(["--edition", "2021", "-A", "warnings", "main.rs"])
                .status()
                .unwrap();
            assert!(done.success());
            assert!(Command::new(dir.0.join("main")).status().unwrap().success());
        }
        assert_eq!(
            allow::total(&allow::Invoice {
                net: 1000,
                days_late: 10
            }),
            1000
        );
        assert_eq!(
            expect_file::total(&expect_file::Invoice {
                net: 1000,
                days_late: 10
            }),
            1000
        );
        assert_eq!(
            expect_item::total(&expect_item::Invoice {
                net: 1000,
                days_late: 10
            }),
            1000
        );
    }

    /// Razlog se ispiše uz poruku, a sa `-D warnings` je to greška.
    #[test]
    fn reason_is_printed() {
        let dir = Dir::new("reason");
        let code = with_calls(&read("expect_item.rs"), LATE);
        let text = dir.lib(&code);
        assert!(text.contains(UNFULFILLED));
        assert!(text.contains("= note: čeka obračun kašnjenja"));
        assert!(!text.contains("popustu"));
        let strict = ["--crate-type", "lib", "-D", "warnings"];
        let (ok, text) = dir.run("rustc", &code, &strict);
        assert!(!ok);
        assert!(text.contains("error: this lint expectation is unfulfilled"));
        // Uz `--cap-lints`, kako Cargo prevodi tuđe pakete, nema ničega.
        let foreign = ["--crate-type", "lib", "--cap-lints", "allow"];
        assert_eq!(dir.run("rustc", &code, &foreign), (true, String::new()));
    }

    /// Slika „Pet nivoa“: prva reč poruke kad problem postoji, i kad ne.
    #[test]
    fn five_levels() {
        let dir = Dir::new("levels");
        let first = |level: &str, item: &str| {
            let code = format!("#[{level}(dead_code)]\n{item} late_fee() {{}}\n");
            let (_, text) = dir.run("rustc", &code, &["--crate-type", "lib"]);
            text.lines().next().unwrap_or("").to_string()
        };
        let used = "warning: function `late_fee` is never used";
        let error = "error: function `late_fee` is never used";
        for (level, dead, alive) in [
            ("allow", "", ""),
            ("expect", "", UNFULFILLED),
            ("warn", used, ""),
            ("deny", error, ""),
            ("forbid", error, ""),
        ] {
            assert_eq!(first(level, "fn"), dead, "{level}");
            assert_eq!(first(level, "pub fn"), alive, "{level}");
        }
    }

    /// Slika „Isti fajl, dva prevođenja“.
    #[test]
    fn test_build_is_another_program() {
        let dir = Dir::new("test");
        let said = |mark: &str| {
            let code = format!(
                "{mark}\nfn late_fee(days: u64) -> u64 {{ days * 5 }}\n\
                 #[cfg(test)]\nmod tests {{\n    #[test]\n    fn ten() {{ \
                 assert_eq!(super::late_fee(2), 10); }}\n}}\n"
            );
            let (ok, test) = dir.run("rustc", &code, &["--test"]);
            assert!(ok, "{test}");
            [dir.lib(&code), test].map(|t| t.lines().next().unwrap_or("").to_string())
        };
        assert_eq!(said("#[expect(dead_code)]"), ["", UNFULFILLED]);
        assert_eq!(said("#[cfg_attr(not(test), expect(dead_code))]"), ["", ""]);
        assert_eq!(said("#[cfg(test)]"), ["", ""]);
    }

    /// Sitna pravila iz teksta.
    #[test]
    fn small_print() {
        let dir = Dir::new("small");
        // Oznaka pokriva i ono što označena funkcija zove.
        let chain = "#[expect(dead_code)]\nfn a() { b() }\nfn b() {}\n";
        assert_eq!(dir.lib(chain), "");
        assert_eq!(dir.lib(&chain.replace("expect", "allow")), "");
        // Funkcija koja je `pub` za ovu proveru nije mrtva.
        assert!(
            dir.lib("#[expect(dead_code)]\npub fn a() {}\n")
                .contains(UNFULFILLED)
        );
        // Svako ime u spisku je posebno očekivanje.
        let two = "#[expect(unused_variables, unused_mut)]\npub fn a() { let x = 1; }\n";
        assert_eq!(unfulfilled(&dir.lib(two)), [1]);
        // Za grupu je dovoljna jedna provera iz nje.
        assert_eq!(
            dir.lib(&two.replace("unused_variables, unused_mut", "unused")),
            ""
        );
        // Jedno upozorenje ispuni oznaku, a drugo prođe uz njega.
        let new = "#[expect(unused_variables)]\npub fn a(days: u8) { let x = 1; }\n";
        assert_eq!(dir.lib(new), "");
        // Donja crta u imenu utiša isto, i ne pita kada prestaje.
        let under = "fn _a() {}\npub fn b() { _a() }\n";
        assert_eq!(dir.lib(under), "");
        assert_eq!(dir.lib("fn _a() {}\n"), "");
        // Zastarela funkcija: oznaka važi dok se stari poziv ne zameni.
        let old = "#[deprecated] pub fn a() {}\npub fn c() {}\n\
                   #[expect(deprecated)]\npub fn b() { a() }\n";
        assert_eq!(dir.lib(old), "");
        let new = old.replace("{ a() }", "{ c() }");
        assert_eq!(unfulfilled(&dir.lib(&new)), [3]);
        // Bliža oznaka nadjača `deny`, a `--force-warn` nadjača nju.
        let near = "#![deny(dead_code)]\n#[expect(dead_code)]\nfn a() {}\n";
        assert_eq!(dir.lib(near), "");
        assert_eq!(dir.lib(&near.replace("expect", "allow")), "");
        let force = ["--crate-type", "lib", "--force-warn", "dead_code"];
        assert!(never_used(
            &dir.run("rustc", "#[allow(dead_code)]\nfn a() {}\n", &force)
                .1,
            "a"
        ));
        // Pogrešno napisano ime provere se prijavi.
        let typo = dir.lib("#[expect(ded_code)]\npub fn a() {}\n");
        assert!(typo.starts_with("warning: unknown lint: `ded_code`"));
        // Unutrašnji `allow` uzme upozorenje, pa ga spoljni `expect` ne vidi.
        let inner =
            "#[expect(unused_variables)]\npub fn a() { #[allow(unused_variables)] let x = 1; }\n";
        assert_eq!(unfulfilled(&dir.lib(inner)), [1]);
    }

    /// Očekivanje za clippy proverava samo clippy.
    #[test]
    fn clippy_lints() {
        let dir = Dir::new("clippy");
        let lib = ["--crate-type", "lib"];
        let stale = "#[expect(clippy::needless_return)]\npub fn a() -> u8 { 1 }\n";
        assert_eq!(dir.lib(stale), "");
        let (_, text) = dir.run("clippy-driver", stale, &lib);
        assert!(text.starts_with(UNFULFILLED));
        // Provera koja traži `expect` svuda gde stoji `allow`.
        let old = "#[allow(clippy::needless_return)]\npub fn a() -> u8 { return 1; }\n";
        let flags = ["--crate-type", "lib", "-W", "clippy::allow_attributes"];
        let (_, text) = dir.run("clippy-driver", old, &flags);
        assert!(text.starts_with("warning: #[allow] attribute found"));
        assert!(text.contains("help: replace it with: `expect`"));
        assert_eq!(dir.run("clippy-driver", old, &lib), (true, String::new()));
    }
}
