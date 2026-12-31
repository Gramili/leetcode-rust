//! String building: koliko puta se traži memorija dok tekst nastaje, i
//! kada novi tekst ostane u starom bloku.
//!
//! Posle `a + "!"` levi tekst više ne važi:
//! ```compile_fail,E0382
//! let a = String::from("hvala");
//! let b = a + "!";
//! println!("{a} {b}");
//! ```

pub mod in_between;
pub mod joined;
pub mod plus;
pub mod with_format;
pub mod written;

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::fmt::Write;

    thread_local! { static ASKED: Cell<usize> = const { Cell::new(0) }; }

    /// Broji zahteve, za svaku nit posebno. `realloc` nije napisan, pa
    /// podrazumevani poziva `alloc`, i svako preseljenje se broji.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ASKED.try_with(|a| a.set(a.get() + 1));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Rezultat, i koliko je puta tražena memorija dok je nastajao.
    fn asked<T>(work: impl FnOnce() -> T) -> (T, usize) {
        let before = ASKED.get();
        let made = work();
        (made, ASKED.get() - before)
    }

    /// Kapacitet posle dopisivanja: bar koliko treba, dvostruko, i bar 8.
    fn grown(cap: usize, need: usize) -> usize {
        if need > cap {
            need.max(2 * cap).max(8)
        } else {
            cap
        }
    }

    #[test]
    fn page_example() {
        assert_eq!(plus::run("hvala"), "hvala, hvala");
        assert_eq!(with_format::run("hvala"), "hvala, hvala");
        assert_eq!(joined::run("hvala"), "hvala, hvala");
        assert_eq!(in_between::run("hvala"), "hvala1;hvala2;");
        assert_eq!(written::run("hvala"), "hvala1;hvala2;");
    }

    /// Brojač ispod slike i kapacitet rezultata, za sve dužine sa stranice.
    #[test]
    fn requests_on_the_picture() {
        for n in 1..=6 {
            let text = &"abcdef"[..n];
            let twice = 2 * n + 2;
            let moves = usize::from(twice > 8);
            let end = grown(8, twice);

            let (s, times) = asked(|| plus::run(text));
            assert_eq!((s.capacity(), times), (end, 1 + moves));
            // Jedan zahtev je za a, ostali su za rezultat.
            let (s, times) = asked(|| with_format::run(text));
            assert_eq!((s.capacity(), times), (end, 2 + moves));
            let (s, times) = asked(|| joined::run(text));
            assert_eq!((s.capacity(), times), (twice, 1));
            let (s, times) = asked(|| in_between::run(text));
            assert_eq!((s.capacity(), times), (16, 3));
            let (s, times) = asked(|| written::run(text));
            assert_eq!((s.capacity(), times), (16, 1));
        }
    }

    /// Kad ima mesta, `+` ostavlja slova na istoj adresi.
    #[test]
    fn plus_keeps_the_block() {
        let mut a = String::with_capacity(8);
        a.push_str("hvala");
        let before = a.as_ptr();
        let (b, times) = asked(|| a + ", ");
        assert_eq!((b.as_ptr(), b.capacity(), times), (before, 8, 0));
        // Bez slobodnog mesta mora da se traži veći.
        let (c, times) = asked(|| b + "hvala");
        assert_eq!((c.capacity(), times), (16, 1));
    }

    /// Red iz tabele u pravilima: isti tekst, šest zapisa.
    #[test]
    fn table_in_the_rules() {
        let text = "hvala";
        let count = |make: fn(&str) -> String| {
            let (made, times) = asked(|| make(text));
            assert_eq!(made, "hvala, hvala");
            times
        };
        assert_eq!(count(|t| String::from(t) + ", " + t), 3);
        assert_eq!(count(|t| t.to_string() + &format!(", {t}")), 4);
        assert_eq!(count(|t| format!("{t}, {t}")), 2);
        assert_eq!(count(|t| [t, ", ", t].concat()), 1);
        assert_eq!(count(|t| [t, t].join(", ")), 1);
        let reserved = |t: &str| {
            let mut s = String::with_capacity(2 * t.len() + 2);
            s.push_str(t);
            s.push_str(", ");
            s.push_str(t);
            s
        };
        assert_eq!(count(reserved), 1);
    }

    /// `format!` početno mesto procenjuje samo po stalnom delu teksta.
    #[test]
    fn format_guesses_the_first_block() {
        let t = "x".repeat(100);
        // Počinje umetnutim delom: ne traži ništa unapred.
        let (s, times) = asked(|| format!("{t}!"));
        assert_eq!((s.len(), s.capacity(), times), (101, 200, 2));
        // Počinje stalnim delom od 8 slova: odmah dvostruko toliko.
        let (s, times) = asked(|| format!("Zdravo, {}", &t[..5]));
        assert_eq!((s.len(), s.capacity(), times), (13, 16, 1));
    }

    /// Pozdrav iz šestog programa, popravljen na dva načina.
    #[test]
    fn greeting_two_ways() {
        let hello = "Zdravo, ";
        for n in 1..=6 {
            let text = &"abcdef"[..n];
            let (s, times) = asked(|| hello.to_owned() + text);
            assert_eq!((s.capacity(), times), (16, 2));
            let (s, times) = asked(|| format!("Zdravo, {text}"));
            assert_eq!((s.capacity(), times), (16, 1));
        }
    }

    /// Broj i tekst se u postojeći blok upišu bez ijednog zahteva.
    #[test]
    fn write_asks_only_when_full() {
        let mut s = String::with_capacity(32);
        let text = "hvala";
        let ((), times) = asked(|| {
            write!(s, "{text}-{:>5}-{:.2}", 42, 2.5).unwrap();
        });
        assert_eq!((s.as_str(), times), ("hvala-   42-2.50", 0));
        let ((), times) = asked(|| s.push_str(&format!("{}", 7)));
        assert_eq!(times, 1);
    }

    /// `clear` ostavlja blok, pa se sledeći tekst piše u isti.
    #[test]
    fn clear_keeps_the_block() {
        let mut s = String::from("hvala");
        let before = s.as_ptr();
        s.clear();
        let ((), times) = asked(|| s.push_str("dan"));
        assert_eq!((s.as_ptr(), s.capacity(), times), (before, 5, 0));
    }
}
