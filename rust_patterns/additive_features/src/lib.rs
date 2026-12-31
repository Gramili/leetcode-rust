//! Additive features: biblioteka `kurs` čita kurs evra, a tri paketa je
//! traže sa različitim željama. Feature koji isključuje, feature koji menja
//! ponašanje, i feature koji samo dodaje nov tip.
//!
//! Cargo spaja feature-e tek kad ima više paketa, pa testovi prave mali
//! radni prostor u privremenom folderu i grade ga pravim cargo-om, bez mreže.

pub mod additive;
pub mod negative;
pub mod positive;

#[cfg(test)]
mod tests {
    use std::fs;
    use std::path::{Path, PathBuf};
    use std::process::{Command, Output};

    /// Radni prostor koji nestane na kraju testa.
    struct Space(PathBuf);

    impl Space {
        /// `kurs` sa datim feature-ima i kodom, i paketi koji ga koriste:
        /// ime, ostatak reda zavisnosti, i `main.rs`.
        fn new(name: &str, features: &str, code: &str, users: &[(&str, &str, &str)]) -> Space {
            let name = format!("pat_additive_{}_{name}", std::process::id());
            let space = Space(std::env::temp_dir().join(name));
            let names: Vec<_> = users.iter().map(|u| format!("{:?}", u.0)).collect();
            let members = names.join(", ");
            space.write(
                "Cargo.toml",
                &format!("[workspace]\nresolver = \"2\"\nmembers = [\"kurs\", {members}]\n"),
            );
            let package = |name| format!("[package]\nname = \"{name}\"\nedition = \"2021\"\n");
            space.write(
                "kurs/Cargo.toml",
                &format!("{}[features]\n{features}\n", package("kurs")),
            );
            space.write("kurs/src/lib.rs", code);
            for (user, ask, main) in users {
                let ask = format!("[dependencies]\nkurs = {{ path = \"../kurs\"{ask} }}\n");
                space.write(
                    &format!("{user}/Cargo.toml"),
                    &format!("{}{ask}", package(user)),
                );
                space.write(&format!("{user}/src/main.rs"), main);
            }
            space
        }

        fn write(&self, path: &str, text: &str) {
            let path = self.0.join(path);
            fs::create_dir_all(path.parent().unwrap()).unwrap();
            fs::write(path, text).unwrap();
        }

        fn cargo(&self, args: &str) -> Output {
            let cargo = std::env::var_os("CARGO").unwrap_or("cargo".into());
            Command::new(cargo)
                .current_dir(&self.0)
                .env("CARGO_TARGET_DIR", self.0.join("target"))
                .env_remove("RUSTFLAGS")
                .args(args.split(' '))
                .arg("--offline")
                .output()
                .unwrap()
        }

        /// Prazno kad prođe, inače poruke.
        fn build(&self, what: &str) -> String {
            let done = self.cargo(&format!("build {what}"));
            let text = String::from_utf8(done.stderr).unwrap();
            assert_eq!(done.status.success(), !text.contains("error"), "{text}");
            if done.status.success() {
                String::new()
            } else {
                text
            }
        }

        /// Šta ispiše program koji je poslednje građenje ostavilo.
        fn run(&self, user: &str) -> String {
            let done = Command::new(self.0.join("target/debug").join(user))
                .output()
                .unwrap();
            String::from_utf8(done.stdout).unwrap().trim().to_string()
        }
    }

    impl Drop for Space {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    fn source(name: &str) -> String {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        fs::read_to_string(root.join("src").join(name)).unwrap()
    }

    /// Program koji tri dana čita kurs; ispiše šta je video i broj upita.
    fn reader(import: &str, make: &str) -> String {
        format!(
            "use kurs::{import};
            use std::cell::Cell;
            fn main() {{
                let (day, asked) = (Cell::new(0), Cell::new(0));
                let bank = || {{
                    asked.set(asked.get() + 1);
                    [117, 118, 119][day.get()]
                }};
                let mut rates = {make};
                let seen = [0, 1, 2].map(|d| {{ day.set(d); rates.euro() }});
                println!(\"{{seen:?}} {{}}\", asked.get());
            }}"
        )
    }

    const ONCE: &str = "[117, 117, 117] 1";
    const FRESH: &str = "[117, 118, 119] 3";
    const USERS: [&str; 3] = ["sajt", "kiosk", "izvestaj"];

    /// Šta svaki paket dobije kad se gradi sam, pa kad se grade svi.
    fn check(file: &str, features: &str, cached: &str, fresh: &str, want: [&str; 3]) {
        let plain = reader("Rates", "Rates::new(bank)");
        let asks = if file == "additive.rs" {
            reader("{Cached, Rates}", "Cached::new(Rates::new(bank))")
        } else {
            plain.clone()
        };
        let users = [
            (USERS[0], cached, &*asks),
            (USERS[1], cached, &*asks),
            (USERS[2], fresh, &*plain),
        ];
        let space = Space::new(file, features, &source(file), &users);
        for (user, alone) in USERS.into_iter().zip([ONCE, ONCE, FRESH]) {
            assert_eq!(space.build(&format!("-p {user}")), "");
            assert_eq!(space.run(user), alone, "{file}: samo {user}");
        }
        assert_eq!(space.build("--workspace"), "");
        assert_eq!(USERS.map(|u| space.run(u)), want, "{file}: svi");
        // Ko se posle toga opet gradi sam, opet je ispravan.
        assert_eq!(space.build("-p sajt"), "");
        assert_eq!(space.run("sajt"), ONCE);
    }

    #[test]
    fn negative_feature_breaks_the_others() {
        let ask = ", features = [\"no_cache\"]";
        check(
            "negative.rs",
            "no_cache = []",
            "",
            ask,
            [FRESH, FRESH, FRESH],
        );
    }

    #[test]
    fn positive_feature_changes_the_one_who_opted_out() {
        let features = "default = [\"cache\"]\ncache = []";
        let ask = ", default-features = false";
        check("positive.rs", features, "", ask, [ONCE, ONCE, ONCE]);
    }

    #[test]
    fn additive_feature_changes_nobody() {
        let ask = ", features = [\"cache\"]";
        check("additive.rs", "cache = []", ask, "", [ONCE, ONCE, FRESH]);
    }

    /// Jedan program koji koristi dva paketa nema čime da ih razdvoji.
    #[test]
    fn one_program_has_one_copy() {
        let code = source("negative.rs");
        let ask = ", features = [\"no_cache\"]";
        let main = reader("Rates", "Rates::new(bank)").replace("fn main", "pub fn show");
        let space = Space::new(
            "one",
            "no_cache = []",
            &code,
            &[
                ("sajt", "", ""),
                ("izvestaj", ask, ""),
                (
                    "sve",
                    " }\nsajt = { path = \"../sajt\" }\nizvestaj = { path = \"../izvestaj\"",
                    "fn main() { sajt::show(); izvestaj::show(); }",
                ),
            ],
        );
        for user in ["sajt", "izvestaj"] {
            fs::remove_file(space.0.join(user).join("src/main.rs")).unwrap();
            space.write(&format!("{user}/src/lib.rs"), &main);
        }
        assert_eq!(space.build("-p sve"), "");
        assert_eq!(space.run("sve"), format!("{FRESH}\n{FRESH}"));
        let tree = space.cargo("tree -p sve -e features -i kurs");
        let tree = String::from_utf8(tree.stdout).unwrap();
        let line = tree
            .lines()
            .position(|l| l.contains("kurs feature \"no_cache\""));
        let who = tree.lines().nth(line.unwrap() + 1).unwrap();
        assert!(who.contains("izvestaj"), "{tree}");
    }

    /// Slika „Tuđ feature“: paket koristi `Cached`, a nije ga tražio.
    #[test]
    fn borrowed_feature() {
        let code = source("additive.rs");
        let cached = reader("{Cached, Rates}", "Cached::new(Rates::new(bank))");
        let ask = ", features = [\"cache\"]";
        let users = [("sajt", ask, &*cached), ("kiosk", "", &*cached)];
        let space = Space::new("borrowed", "cache = []", &code, &users);
        assert_eq!(space.build("--workspace"), "");
        assert_eq!(space.run("kiosk"), ONCE);
        let text = space.build("-p kiosk");
        assert!(text.contains("error[E0432]: unresolved import `kurs::Cached`"));
        assert!(text.contains("the item is gated behind the `cache` feature"));
    }

    const SAVE: &str = "
        pub fn cents(euro: u32) -> u32 { euro * 100 }
        #[cfg(GATE)]
        pub fn save(path: &std::path::Path, euro: u32) -> std::io::Result<()> {
            std::fs::write(path, euro.to_string())
        }";
    const SAVES: &str = "fn main() { let _ = kurs::save; }";
    const COUNTS: &str = "fn main() { println!(\"{}\", kurs::cents(117)); }";

    /// Slika „std ili no_std“: ista funkcija, a dva imena za feature.
    #[test]
    fn std_instead_of_no_std() {
        let head = "#![cfg_attr(feature = \"no_std\", no_std)]";
        let code = SAVE.replace("GATE", "not(feature = \"no_std\")");
        let ask = ", features = [\"no_std\"]";
        let users = [("alat", "", SAVES), ("senzor", ask, COUNTS)];
        let space = Space::new("no_std", "no_std = []", &format!("{head}{code}"), &users);
        assert_eq!(space.build("-p alat"), "");
        assert_eq!(space.build("-p senzor"), "");
        let text = space.build("--workspace");
        assert!(text.contains("error[E0425]: cannot find value `save` in crate `kurs`"));

        let head = "#![no_std]\n#[cfg(feature = \"std\")]\nextern crate std;\n";
        let code = SAVE.replace("GATE", "feature = \"std\"");
        let code = code.replace("euro.to_string()", "std::format!(\"{euro}\")");
        let ask = ", features = [\"std\"]";
        let users = [("alat", ask, SAVES), ("senzor", "", COUNTS)];
        let space = Space::new("std", "std = []", &format!("{head}{code}"), &users);
        for what in ["-p alat", "-p senzor", "--workspace"] {
            assert_eq!(space.build(what), "");
        }
        assert_eq!(space.run("senzor"), "11700");
    }

    /// Kad dva feature-a stvarno ne mogu zajedno, bar neka se to kaže.
    #[test]
    fn exclusive_features_stop_the_build() {
        let code = "#[cfg(all(feature = \"ecb\", feature = \"nbs\"))]
            compile_error!(\"izaberi ecb ili nbs\");";
        let main = "fn main() {}";
        let users = [
            ("sajt", ", features = [\"ecb\"]", main),
            ("kiosk", ", features = [\"nbs\"]", main),
        ];
        let space = Space::new("exclusive", "ecb = []\nnbs = []", code, &users);
        assert_eq!(space.build("-p sajt"), "");
        assert_eq!(space.build("-p kiosk"), "");
        assert!(
            space
                .build("--workspace")
                .contains("error: izaberi ecb ili nbs")
        );
    }
}
