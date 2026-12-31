//! Enum instead of bool arguments: čuvanje dokumenta sa dve kućice na
//! ekranu. Dva bool-a, funkcija za svaki par, i dva enuma.
//!
//! Zamenjena dva bool-a se prevedu:
//!
//! ```
//! fn save(zip: bool, replace: bool) -> &'static str {
//!     if replace { "preko starog" } else if zip { "sažeto" } else { "obično" }
//! }
//! let (zip, replace) = (true, false);
//! assert_eq!(save(zip, replace), "sažeto");
//! assert_eq!(save(replace, zip), "preko starog");
//! ```
//!
//! Zamenjena dva enuma ne:
//!
//! ```compile_fail,E0308
//! enum Existing { Keep, Replace }
//! enum Packing { Plain, Zip }
//! fn save(packing: Packing, existing: Existing) {}
//! save(Existing::Keep, Packing::Zip);
//! ```
//!
//! Ni go bool ne prolazi:
//!
//! ```compile_fail,E0308
//! enum Existing { Keep, Replace }
//! fn save(existing: Existing) {}
//! save(true);
//! ```
//!
//! Treća mogućnost: `match` bez nje se ne prevodi.
//!
//! ```compile_fail,E0004
//! enum Existing { Keep, Replace, Backup }
//! fn may_write(existing: Existing) -> bool {
//!     match existing {
//!         Existing::Keep => false,
//!         Existing::Replace => true,
//!     }
//! }
//! ```
//!
//! Drugo ime za isti tip nije zaštita:
//!
//! ```
//! type Zip = bool;
//! type Replace = bool;
//! fn save(zip: Zip, replace: Replace) -> (bool, bool) { (zip, replace) }
//! let (zip, replace): (Zip, Replace) = (true, false);
//! assert_eq!(save(replace, zip), (false, true));
//! ```

pub mod bools;
pub mod enums;
pub mod methods;

#[cfg(test)]
mod tests {
    use super::{bools, enums, methods};

    macro_rules! run {
        ($m:ident, $old:expr, $replace:expr, $zip:expr) => {{
            let old: Option<&str> = $old;
            let mut slot = old.map(|t| $m::File {
                text: t.to_string(),
                zipped: false,
            });
            let form = $m::Form {
                replace: $replace,
                zip: $zip,
            };
            let reply = $m::submit(&mut slot, "novi plan", &form);
            let file = slot.unwrap();
            (reply == $m::Reply::Saved, file.text, file.zipped)
        }};
    }

    #[test]
    fn page_example() {
        let kept = (false, "stari plan".to_string(), false);
        assert_eq!(run!(enums, Some("stari plan"), false, true), kept);
        assert_eq!(run!(methods, Some("stari plan"), false, true), kept);
        // Isti izbor, zamenjena mesta: starog teksta više nema.
        let lost = (true, "novi plan".to_string(), false);
        assert_eq!(run!(bools, Some("stari plan"), false, true), lost);
    }

    /// Kad su obe kućice iste, zamena se ne vidi.
    #[test]
    fn swap_hides_when_equal() {
        for old in [None, Some("stari plan")] {
            for replace in [false, true] {
                for zip in [false, true] {
                    let good = run!(enums, old, replace, zip);
                    assert_eq!(run!(methods, old, replace, zip), good);
                    let same = run!(bools, old, replace, zip) == good;
                    assert_eq!(same, replace == zip);
                }
            }
        }
    }

    #[test]
    fn same_size_as_bool() {
        use std::mem::size_of;
        assert_eq!(size_of::<enums::Existing>(), size_of::<bool>());
        assert_eq!(size_of::<Option<enums::Existing>>(), 1);
    }

    /// `From<bool>` vraća rupu: `into()` prihvata bilo koji bool.
    #[test]
    fn from_bool_reopens_the_hole() {
        #[derive(Debug, PartialEq)]
        struct Zip(bool);
        #[derive(Debug, PartialEq)]
        struct Replace(bool);
        impl From<bool> for Zip {
            fn from(on: bool) -> Zip {
                Zip(on)
            }
        }
        impl From<bool> for Replace {
            fn from(on: bool) -> Replace {
                Replace(on)
            }
        }
        fn save(zip: Zip, replace: Replace) -> (bool, bool) {
            (zip.0, replace.0)
        }
        let (zip, replace) = (true, false);
        assert_eq!(save(replace.into(), zip.into()), (false, true));
    }

    /// Uslov `==` ćuti kad enum dobije treću mogućnost.
    #[test]
    fn equality_misses_new_variant() {
        #[derive(PartialEq)]
        enum Existing {
            Keep,
            Replace,
            Backup,
        }
        let refuses = |e: Existing| e == Existing::Keep;
        assert!(refuses(Existing::Keep));
        // Backup je ovde isto što i Replace, i stari fajl propada.
        assert_eq!(refuses(Existing::Backup), refuses(Existing::Replace));
    }
}
