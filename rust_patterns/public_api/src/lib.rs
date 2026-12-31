//! Re-export the public API: biblioteka za račune i programi koji je
//! uvoze. Javni moduli, javni moduli uz `pub use`, i privatni moduli uz
//! `pub use`. U verziji 1.1 `Vat` prelazi u drugi modul; te verzije su u
//! folderu `next/`, a test programe prevodi uz obe.
//!
//! Privatan modul, a ime izneto u koren:
//!
//! ```
//! use pat_public_api::reexport::{Invoice, Vat};
//! assert_eq!(Invoice::new(12_500).total(Vat::new(20)), 150);
//! ```
//!
//! ```compile_fail,E0603
//! use pat_public_api::reexport::tax::Vat;
//! ```
//!
//! Isto u standardnoj biblioteci: modul u kome je `HashMap` napisana.
//!
//! ```compile_fail,E0603
//! use std::collections::hash::map::HashMap;
//! ```
//!
//! `pub(crate)` ne može dalje od paketa, ni preko `pub use`:
//!
//! ```compile_fail,E0364
//! mod tax {
//!     pub(crate) fn round(para: u64) -> u64 { (para + 50) / 100 }
//! }
//! pub use tax::round;
//! fn main() {}
//! ```

pub mod open_modules;
pub mod reexport;
pub mod two_paths;

#[cfg(test)]
#[path = "../next/reexport.rs"]
mod next_reexport;

#[cfg(test)]
mod tests {
    use super::{open_modules, reexport, two_paths};
    use std::fs;
    use std::path::{Path, PathBuf};
    use std::process::Command;

    /// Radni folder koji nestane na kraju testa.
    struct Dir(PathBuf);

    impl Dir {
        fn new(name: &str) -> Dir {
            let name = format!("pat_public_api_{}_{name}", std::process::id());
            let path = std::env::temp_dir().join(name);
            fs::create_dir_all(&path).unwrap();
            Dir(path)
        }

        /// Prevede tekst kao paket `billing`; vraća šta je kompajler rekao.
        fn library(&self, code: &str, lint: &str) -> String {
            fs::write(self.0.join("billing.rs"), code).unwrap();
            let done = Command::new("rustc")
                .current_dir(&self.0)
                .args(["--edition", "2021", "--crate-type", "lib", "-W", lint])
                .args(["--emit", "metadata", "billing.rs"])
                .output()
                .unwrap();
            let text = String::from_utf8(done.stderr).unwrap();
            assert!(done.status.success(), "{text}");
            text
        }

        /// Prevede program uz `billing`; vraća poruke, prazno ako ih nema.
        fn program(&self, code: &str) -> String {
            fs::write(self.0.join("user.rs"), code).unwrap();
            let done = Command::new("rustc")
                .current_dir(&self.0)
                .args(["--edition", "2021", "-A", "unused", "--emit", "metadata"])
                .args(["--extern", "billing=libbilling.rmeta", "user.rs"])
                .output()
                .unwrap();
            String::from_utf8(done.stderr).unwrap()
        }

        /// Kodovi grešaka kad program uveze ovu putanju.
        fn import(&self, path: &str) -> Vec<String> {
            let text = self.program(&format!("use billing::{path};\nfn main() {{}}\n"));
            let codes = text.lines().filter_map(|l| l.strip_prefix("error["));
            codes.map(|l| l[..5].to_string()).collect()
        }
    }

    impl Drop for Dir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    fn read(path: &str) -> String {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        fs::read_to_string(root.join(path)).unwrap()
    }

    /// Cela tabela sa stranice: pet putanja, tri biblioteke, dve verzije.
    #[test]
    fn page_example() {
        const PATHS: [&str; 5] = [
            "Invoice",
            "Vat",
            "invoice::Invoice",
            "tax::Vat",
            "tax::round",
        ];
        let gone: &[&str] = &["E0432"];
        let closed: &[&str] = &["E0603"];
        let ok: &[&str] = &[];
        let table = [
            ("src/open_modules.rs", [gone, gone, ok, ok, ok]),
            ("next/open_modules.rs", [gone, gone, ok, gone, gone]),
            ("src/two_paths.rs", [ok, ok, ok, ok, ok]),
            ("next/two_paths.rs", [ok, ok, ok, gone, gone]),
            ("src/reexport.rs", [ok, ok, closed, closed, closed]),
        ];
        let dir = Dir::new("page");
        for (file, want) in table {
            dir.library(&read(file), "unused");
            assert_eq!(PATHS.map(|p| dir.import(p)), want, "{file}");
        }
        // Posle izmene ko je uvezao iz korena ne primeti ništa.
        dir.library(&read("next/reexport.rs"), "unused");
        assert_eq!([dir.import("Invoice"), dir.import("Vat")], [ok, ok]);
    }

    /// Premešten je samo tekst: obe verzije računaju isto.
    #[test]
    fn same_result_everywhere() {
        use super::next_reexport as next;
        for net in (0..5_000).step_by(37) {
            for percent in [0, 10, 20] {
                let want = next::Invoice::new(net).total(next::Vat::new(percent));
                let vat = open_modules::tax::Vat::new(percent);
                assert_eq!(open_modules::invoice::Invoice::new(net).total(vat), want);
                let vat = two_paths::Vat::new(percent);
                assert_eq!(two_paths::Invoice::new(net).total(vat), want);
                let vat = reexport::Vat::new(percent);
                assert_eq!(reexport::Invoice::new(net).total(vat), want);
            }
        }
    }

    /// Dve putanje, a jedan tip.
    #[test]
    fn two_paths_are_one_type() {
        let vat: two_paths::tax::Vat = two_paths::Vat::new(20);
        assert_eq!(vat.of(500), 100);
    }

    const UNNAMED: &str = "
        mod invoice {
            pub struct Invoice;
            pub struct Summary { pub net: u64 }
            impl Invoice {
                pub fn summary(&self) -> Summary { Summary { net: 5 } }
            }
        }
        pub use invoice::Invoice;
    ";

    /// Slika „Tip koji ne može da se imenuje“.
    #[test]
    fn type_without_a_name() {
        let dir = Dir::new("unnamed");
        let text = dir.library(UNNAMED, "unnameable_types");
        assert!(text.contains("struct `Summary` is reachable but cannot be named"));
        // Bez uključene provere kompajler ćuti.
        assert_eq!(dir.library(UNNAMED, "unused"), "");
        // Poziv i čitanje polja rade.
        let used = "fn main() { let n = billing::Invoice.summary().net; }";
        assert_eq!(dir.program(used), "");
        // Ime ne može da se napiše ni jednom putanjom.
        assert_eq!(dir.import("Summary"), ["E0432"]);
        assert_eq!(dir.import("invoice::Summary"), ["E0603"]);
        let named = format!("{UNNAMED}pub use invoice::Summary;");
        assert_eq!(dir.library(&named, "unnameable_types"), "");
        assert!(dir.import("Summary").is_empty());
    }

    /// Slika „Stara adresa“: ko od starih korisnika dobije upozorenje.
    #[test]
    fn keeping_the_old_path() {
        const RATES: &str = "mod rates { pub struct Vat(u64); }\npub use rates::Vat;\n";
        const OLD: &str = "use billing::tax::Vat;\nfn main() { let v: Option<Vat> = None; }";
        let note = "#[deprecated(note = \"koristi billing::Vat\")]";
        let dir = Dir::new("old");
        let seen = |tax: String| {
            dir.library(&format!("{RATES}{tax}"), "unused");
            let text = dir.program(OLD);
            assert!(!text.contains("error"), "{text}");
            text.lines().next().unwrap_or("").to_string()
        };
        // Stari uvoz radi, ali niko ne sazna da je zastareo.
        let quiet = "pub use crate::rates::Vat;";
        assert_eq!(seen(format!("pub mod tax {{ {quiet} }}")), "");
        assert_eq!(seen(format!("pub mod tax {{ {note} {quiet} }}")), "");
        assert_eq!(seen(format!("{note} pub mod tax {{ {quiet} }}")), "");
        // Oznaku na modulu vidi samo ko uveze sam modul.
        let text = dir.program("use billing::tax;\nfn main() {}");
        assert!(text.starts_with("warning: use of deprecated module `billing::tax`"));
        // Drugo ime za isti tip upozori svakoga ko ga uveze.
        let alias = "pub type Vat = crate::rates::Vat;";
        assert_eq!(
            seen(format!("pub mod tax {{ {note} {alias} }}")),
            "warning: use of deprecated type alias `billing::tax::Vat`: koristi billing::Vat"
        );
    }

    /// `pub use tax::*` iznese sve što je `pub`, i ono što se doda kasnije.
    #[test]
    fn glob_exports_whatever_is_public() {
        let dir = Dir::new("glob");
        let first = "mod tax { pub struct Vat; }\npub use tax::*;\n";
        dir.library(first, "unused");
        assert_eq!(dir.import("helper"), ["E0432"]);
        dir.library(&first.replace("Vat;", "Vat; pub fn helper() {}"), "unused");
        assert!(dir.import("helper").is_empty());
        // Ono što je samo za paket zvezdica preskoči.
        let inner = first.replace("Vat;", "Vat; pub(crate) fn helper() {}");
        dir.library(&inner, "unused");
        assert_eq!(dir.import("helper"), ["E0603"]);
    }

    /// `unreachable_pub` nađe `pub` koji spolja ionako niko ne vidi.
    #[test]
    fn pub_that_reaches_nobody() {
        let dir = Dir::new("unreachable");
        let code = "mod tax { pub fn round() {} }\npub fn total() { tax::round() }\n";
        let text = dir.library(code, "unreachable_pub");
        assert!(
            text.starts_with("warning: unreachable `pub` item"),
            "{text}"
        );
        dir.library(
            &code.replace("{ pub fn", "{ pub(crate) fn"),
            "unreachable_pub",
        );
    }

    /// Ime tipa u porukama ide od modula u kome je napisan.
    #[test]
    fn standard_library() {
        let name = std::any::type_name::<std::vec::Vec<u8>>();
        assert_eq!(name, "alloc::vec::Vec<u8>");
        let name = std::any::type_name::<std::collections::HashMap<u8, u8>>();
        assert!(name.starts_with("std::collections::hash::map::HashMap<"));
        // Ista struktura, pod dve javne putanje.
        let map: std::collections::hash_map::HashMap<u8, u8> = std::collections::HashMap::new();
        assert!(map.is_empty());
    }
}
