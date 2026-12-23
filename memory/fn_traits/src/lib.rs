//! Fn, FnMut and FnOnce: šta poziv radi sa onim što closure pamti.
//!
//! Closure koji iznese uhvaćenu vrednost može da se pozove jednom:
//! ```compile_fail,E0382
//! let s = String::from("hvala");
//! let give = move || s;
//! let a = give();
//! let b = give();
//! ```
//! Ne prolazi ni tamo gde se traži `Fn`:
//! ```compile_fail,E0525
//! fn twice(make: impl Fn() -> String) { make(); make(); }
//! let s = String::from("hvala");
//! let give = move || s;
//! twice(give);
//! ```
//! Isti closure napisan u samom pozivu daje drugu grešku:
//! ```compile_fail,E0507
//! fn twice(make: impl Fn() -> String) { make(); make(); }
//! let s = String::from("hvala");
//! twice(move || s);
//! ```
//! Ko menja ono što pamti, traži `let mut`:
//! ```compile_fail,E0596
//! let mut s = String::from("hvala");
//! let cut = move || s.pop();
//! cut();
//! ```
//! Dva closure-a su dva tipa, i kad im je telo isto:
//! ```compile_fail,E0308
//! let mut f = |n: usize| n + 1;
//! f = |n: usize| n + 1;
//! f(1);
//! ```
//! Zato `impl Fn` ne može da vrati čas jedan, čas drugi:
//! ```compile_fail,E0308
//! fn pick(k: usize) -> impl Fn(usize) -> usize {
//!     if k > 3 { move |n| n + k } else { move |n| n * k }
//! }
//! ```
//! Closure koji nešto pamti nije pokazivač na funkciju:
//! ```compile_fail,E0308
//! let k = 5;
//! let f: fn(usize) -> usize = move |n| n + k;
//! f(1);
//! ```

pub mod boxed;
pub mod by_mut;
pub mod by_ref;
pub mod by_value;
pub mod pointer;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(by_ref::run("hvala"), "6 15");
        assert_eq!(by_mut::run("hvala"), "4 3");
        assert_eq!(by_value::run("hvala"), "hvala 5");
        assert_eq!(boxed::run("hvala"), 15);
        assert_eq!(boxed::run("ok"), 20);
        assert_eq!(pointer::run("hvala"), 11);
    }

    #[test]
    fn popping_an_empty_text_is_fine() {
        assert_eq!(by_mut::run("a"), "0 0");
    }

    /// Ono što prevodilac napravi od `move |n| s.len() + n`, rukom.
    struct Add {
        s: String,
    }

    impl Add {
        fn call(&self, n: usize) -> usize {
            self.s.len() + n
        }
    }

    #[test]
    fn a_closure_is_a_struct_with_one_method() {
        let by_hand = Add { s: "hvala".into() };
        let s = String::from("hvala");
        let add = move |n: usize| s.len() + n;
        assert_eq!((add(1), add(10)), (by_hand.call(1), by_hand.call(10)));
        assert_eq!(size_of_val(&add), size_of::<Add>());
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes() {
        fn make(text: &str) -> impl Fn(usize) -> usize {
            let s = String::from(text);
            move |n| s.len() + n
        }
        // Sa impl Fn je ceo closure na stack-u, a sa Box samo dve adrese.
        assert_eq!(size_of_val(&make("hvala")), 24);
        assert_eq!(size_of::<Box<dyn Fn(usize) -> usize>>(), 16);
        assert_eq!(size_of::<fn(usize) -> usize>(), 8);
        // Vrsta poziva ne menja veličinu: sva tri pamte jedan String.
        let (r, mut m, o) = (String::from("a"), String::from("b"), String::from("c"));
        let reads = move || r.len();
        let mut edits = move || m.pop();
        let gives = move || o;
        assert_eq!(size_of_val(&reads), 24);
        assert_eq!(size_of_val(&edits), 24);
        assert_eq!(size_of_val(&gives), 24);
        assert_eq!((reads(), edits(), gives()), (1, Some('b'), "c".into()));
    }

    fn by_fn(f: impl Fn() -> usize) -> usize {
        f() + f()
    }

    fn by_fn_mut(mut f: impl FnMut() -> usize) -> usize {
        f() + f()
    }

    fn by_fn_once(f: impl FnOnce() -> usize) -> usize {
        f()
    }

    /// Fn prolazi svuda, FnMut na dva mesta, FnOnce samo na jednom.
    #[test]
    fn who_fits_where() {
        let s = String::from("hvala");
        let reads = || s.len();
        assert_eq!(by_fn(reads), 10);
        assert_eq!(by_fn_mut(reads), 10);
        assert_eq!(by_fn_once(reads), 5);
        let mut count = 0;
        let mut counts = || {
            count += 1;
            count
        };
        assert_eq!(by_fn_mut(&mut counts), 3);
        assert_eq!(by_fn_once(counts), 3);
        let gives = move || s.into_bytes().len();
        assert_eq!(by_fn_once(gives), 5);
    }

    /// Vrednost samo pređe iz ruke u ruku: slova su sve vreme ista.
    #[test]
    fn letters_stay_where_they_were() {
        let s = String::from("hvala");
        let before = s.as_ptr();
        let give = move || s;
        let word = give();
        assert_eq!(word.as_ptr(), before);
    }

    /// Za Copy vrednost move napravi kopiju, pa se spolja ništa ne menja.
    #[test]
    fn a_moved_number_is_a_copy() {
        let mut count = 0;
        let mut next = move || {
            count += 1;
            count
        };
        assert_eq!((next(), next()), (1, 2));
        assert_eq!(count, 0);
    }

    /// Isto telo, ali pamti &str: poziv ga prepiše, pa je closure Fn.
    #[test]
    fn giving_away_a_copy_is_still_fn() {
        fn twice<'a>(make: impl Fn() -> &'a str) -> usize {
            make().len() + make().len()
        }
        let s = "hvala";
        let give = move || s;
        assert_eq!(twice(give), 10);
    }

    /// Popravke za E0382 i E0525.
    #[test]
    fn fixes() {
        let s = String::from("hvala");
        let copies = move || s.clone();
        assert_eq!(copies() + &copies(), "hvalahvala");
        let s = String::from("hvala");
        let look = || s.as_str();
        assert_eq!((look(), look()), ("hvala", "hvala"));
        // Option pusti vrednost napolje jednom, a zvati sme više puta.
        let mut left = Some(String::from("hvala"));
        let mut take = move || left.take();
        assert_eq!(take().as_deref(), Some("hvala"));
        assert_eq!(take(), None);
    }

    /// Ista granica u biblioteci: šta traže map, sort_by_key i Option.
    #[test]
    fn library_bounds() {
        let mut seen = 0;
        let sizes: Vec<usize> = ["ok", "hvala"]
            .iter()
            .map(|w| {
                seen += 1;
                w.len()
            })
            .collect();
        assert_eq!((sizes, seen), (vec![2, 5], 2));
        // unwrap_or_else traži FnOnce, pa sme da preda uhvaćeni tekst.
        let label =
            |found: Option<String>, spare: String| found.unwrap_or_else(move || spare + "!");
        assert_eq!(label(None, "nema".into()), "nema!");
    }
}
