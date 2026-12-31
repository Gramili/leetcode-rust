//! `#[track_caller]`: pomoćna funkcija proverava uslov, a poruka o panici
//! pokaže red onoga ko ju je pozvao. Oznaka mora da stoji na svakoj funkciji
//! između provere i tog reda.
//!
//! Oznaka na zatvorenju u ovom izdanju ne može:
//!
//! ```compile_fail,E0658
//! let check = #[track_caller] |total: u32| assert!(total > 0);
//! check(1);
//! ```
//!
//! Na `main` ne može, jer ona nema pozivaoca:
//!
//! ```compile_fail
//! #[track_caller]
//! fn main() {}
//! ```

pub mod one_level;
pub mod plain;
pub mod whole_chain;

#[cfg(test)]
mod tests {
    use super::{one_level, plain, whole_chain};
    use std::cell::RefCell;
    use std::panic::{Location, catch_unwind, set_hook};
    use std::sync::Once;

    thread_local! {
        static LAST: RefCell<String> = const { RefCell::new(String::new()) };
    }

    /// Mesto iz poruke o panici, kao „fajl.rs:red“. Hook je zajednički za
    /// sve niti, a zapis je za svaku nit poseban.
    fn place(run: impl FnOnce() + std::panic::UnwindSafe) -> Option<String> {
        static HOOK: Once = Once::new();
        HOOK.call_once(|| {
            set_hook(Box::new(|info| {
                let at = info.location().expect("uvek postoji");
                let file = at.file().rsplit('/').next().unwrap_or_default();
                LAST.set(format!("{file}:{}", at.line()));
            }));
        });
        catch_unwind(run).err().map(|_| LAST.take())
    }

    macro_rules! day {
        ($m:ident, $d:expr) => {{
            let [orders, paid, returned, reviews, praise] = $d;
            $m::Day {
                orders,
                paid,
                returned,
                reviews,
                praise,
            }
        }};
    }

    macro_rules! place_of {
        ($m:ident, $d:expr) => {
            place(|| drop($m::report(&day!($m, $d))))
        };
    }

    const PAGE: [u32; 5] = [50, 40, 3, 0, 0];

    /// Brojevi redova su isti kao na slici.
    #[test]
    fn page_example() {
        // Tri dana, i u svakom je drugi poziv pogrešan.
        let days = [[0, 0, 0, 5, 4], [50, 0, 0, 5, 4], PAGE];
        let plain = days.map(|d| place_of!(plain, d).unwrap());
        assert_eq!(plain, ["plain.rs:16"; 3]);
        let one = days.map(|d| place_of!(one_level, d).unwrap());
        assert_eq!(one, ["one_level.rs:23"; 3]);
        let whole = days.map(|d| place_of!(whole_chain, d).unwrap());
        let want = [29, 30, 32].map(|line| format!("whole_chain.rs:{line}"));
        assert_eq!(whole, want);
    }

    #[test]
    fn same_report_when_nothing_is_zero() {
        let want = ["plaćeno: 80 %", "vraćeno: 7 %", "pohvale: 75 %"];
        let day = [50, 40, 3, 8, 6];
        assert_eq!(plain::report(&day!(plain, day)), want);
        assert_eq!(one_level::report(&day!(one_level, day)), want);
        assert_eq!(whole_chain::report(&day!(whole_chain, day)), want);
    }

    #[track_caller]
    fn caller_line() -> u32 {
        Location::caller().line()
    }

    /// Bez oznake `Location::caller()` kaže red u kom sam stoji.
    #[test]
    fn without_the_mark_it_is_its_own_line() {
        fn own() -> (u32, u32) {
            (Location::caller().line(), line!())
        }
        let (at, here) = own();
        assert_eq!(at, here);
        assert_eq!(caller_line(), line!());
    }

    /// Kod u zatvorenju ne vidi pozivaoca funkcije oko njega.
    #[test]
    fn closure_loses_the_caller() {
        #[track_caller]
        fn inside(value: Option<u32>) -> (u32, u32) {
            let from_closure = value.map_or_else(caller_line, |_| caller_line());
            (from_closure, line!() - 1)
        }
        let (at, closure) = inside(Some(1));
        assert_eq!(at, closure);

        // Mesto uzeto pre zatvorenja ostaje tačno.
        #[track_caller]
        fn before() -> u32 {
            let at = Location::caller();
            Some(()).map_or(0, |()| at.line())
        }
        assert_eq!(before(), line!());
    }

    /// Isto sa panikom: `unwrap_or_else(|| panic!())` pokaže sebe, a
    /// `let else` pozivaoca.
    #[test]
    fn panic_in_a_closure_points_inside() {
        const INSIDE: u32 = line!() + 3;
        #[track_caller]
        fn closure(value: Option<u32>) -> u32 {
            value.unwrap_or_else(|| panic!("nema broja"))
        }
        #[track_caller]
        fn guard(value: Option<u32>) -> u32 {
            let Some(value) = value else {
                panic!("nema broja");
            };
            value
        }
        let at = place(|| assert_eq!(closure(None), 0));
        assert_eq!(at.unwrap(), format!("lib.rs:{INSIDE}"));
        let (at, here) = (place(|| assert_eq!(guard(None), 0)), line!());
        assert_eq!(at.unwrap(), format!("lib.rs:{here}"));
    }

    /// Kroz pokazivač na funkciju mesto je njena definicija.
    #[test]
    fn function_pointer_loses_the_caller() {
        const DEFINED: u32 = line!() + 2;
        #[track_caller]
        fn marked() -> u32 {
            Location::caller().line()
        }
        let direct = marked();
        assert_eq!(direct, line!() - 1);
        let pointer: fn() -> u32 = marked;
        assert!((DEFINED - 1..=DEFINED).contains(&pointer()));
        // Predata po imenu: mesto je negde u standardnoj biblioteci.
        #[track_caller]
        fn file(_: u32) -> &'static str {
            Location::caller().file()
        }
        let one = Some(1).filter(|_| direct > 0);
        assert!(one.map(file).unwrap().ends_with("function.rs"));
        let wrapped = one.map(|x| file(x));
        assert!(wrapped.unwrap().ends_with("lib.rs"));
    }

    /// Isto kroz `for_each`, i zatvorenje koje mesto uzme spolja.
    #[test]
    fn passed_by_name_or_wrapped() {
        #[track_caller]
        fn check(value: u32) {
            assert!(value > 0, "nula");
        }
        let by_name = place(|| [0].into_iter().for_each(check)).unwrap();
        assert!(!by_name.starts_with("lib.rs"), "{by_name}");
        let (at, here) = (place(|| [0].into_iter().for_each(|v| check(v))), line!());
        assert_eq!(at.unwrap(), format!("lib.rs:{here}"));

        #[track_caller]
        fn text(value: Option<u32>) -> String {
            let at = Location::caller();
            value.map_or_else(|| format!("nema, {at}"), |v| v.to_string())
        }
        let (got, here) = (text(None), line!());
        assert!(got.contains(&format!("lib.rs:{here}:")), "{got}");
    }

    /// Makro se raspiše na mestu poziva, pa mu oznaka ne treba.
    #[test]
    fn macro_points_to_its_use() {
        macro_rules! check {
            ($value:expr) => {
                if $value == 0 {
                    panic!("nula")
                }
            };
        }
        let zero = std::hint::black_box(0);
        let (at, here) = (place(move || check!(zero)), line!());
        assert_eq!(at.unwrap(), format!("lib.rs:{here}"));
    }

    /// `?` zove `From::from`, pa greška može da zapamti red sa upitnikom.
    #[test]
    fn question_mark_gives_its_line_to_from() {
        struct Failed(u32);
        impl From<std::num::ParseIntError> for Failed {
            #[track_caller]
            fn from(_: std::num::ParseIntError) -> Self {
                Failed(Location::caller().line())
            }
        }
        const HERE: u32 = line!() + 2;
        fn read(text: &str) -> Result<u32, Failed> {
            Ok(text.parse::<u32>()?)
        }
        assert_eq!(read("5").ok(), Some(5));
        assert_eq!(read("x").err().map(|e| e.0), Some(HERE));
    }

    /// `unwrap` i indeks već nose oznaku: vidi se red u kom su napisani.
    #[test]
    fn std_uses_it() {
        const FIRST: Option<u32> = None;
        let empty: Vec<u32> = Vec::new();
        let (at, here) = (place(|| assert_eq!(FIRST.unwrap(), 0)), line!());
        assert_eq!(at.unwrap(), format!("lib.rs:{here}"));
        let (at, here) = (place(move || assert_eq!(empty[0], 0)), line!());
        assert_eq!(at.unwrap(), format!("lib.rs:{here}"));
    }

    /// Mesto je jedan pokazivač.
    #[test]
    fn location_is_one_pointer() {
        assert_eq!(size_of::<&'static Location<'static>>(), size_of::<usize>());
    }
}
