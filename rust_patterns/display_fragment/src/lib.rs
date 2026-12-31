//! Return impl Display instead of String: redovi računa. Funkcije koje
//! vraćaju `String`, funkcije koje vraćaju `impl Display`, i isto to uz
//! poštovanje širine koju je tražio pozivalac.
//!
//! Uputstvo pozajmljuje podatke, pa ne može da nadživi lokalni tekst:
//!
//! ```compile_fail,E0597
//! use pat_display_fragment::padded::row;
//! fn first() -> impl std::fmt::Display {
//!     let name = String::from("kafa");
//!     row(&name, 15_050)
//! }
//! ```
//!
//! `format_args!` ne može da izađe iz funkcije u kojoj je napravljen:
//!
//! ```compile_fail,E0716
//! fn money(para: u32) -> impl std::fmt::Display {
//!     format_args!("{}.{:02}", para / 100, para % 100)
//! }
//! ```

pub mod bare;
pub mod padded;
pub mod strings;

#[cfg(test)]
mod tests {
    use super::{bare, padded, strings};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::fmt::{self, Display, Write};

    thread_local! { static ASKED: Cell<usize> = const { Cell::new(0) }; }

    /// Broji zahteve za memoriju, za svaku nit posebno.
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

    /// Koliko je puta tražena memorija. Podrazumevani `realloc` zove
    /// `alloc`, pa se broji i svako širenje teksta.
    fn asked<T>(work: impl FnOnce() -> T) -> (T, usize) {
        let before = ASKED.get();
        let made = work();
        (made, ASKED.get() - before)
    }

    const ITEMS: [(&str, u32); 3] = [("kafa", 15_050), ("čaj", 9_000), ("kolač", 132_005)];

    #[test]
    fn page_example() {
        let good = "kafa       150.50\nčaj         90.00\nkolač     1320.05\n";
        let wrong = "kafa    150.50\nčaj     90.00\nkolač   1320.05\n";
        // Mesto za ceo račun je spremno, pa se broje samo međutekstovi.
        let mut out = String::with_capacity(100);
        let (_, count) = asked(|| strings::receipt(&ITEMS, &mut out));
        assert_eq!((out.as_str(), count), (good, 12));

        out.clear();
        let (done, count) = asked(|| bare::receipt(&ITEMS, &mut out));
        assert_eq!((done, out.as_str(), count), (Ok(()), wrong, 0));

        out.clear();
        let (done, count) = asked(|| padded::receipt(&ITEMS, &mut out));
        assert_eq!((done, out.as_str(), count), (Ok(()), good, 0));
    }

    /// Po redu: jedan zahtev za iznos i tri za red, jer red raste.
    #[test]
    fn where_the_requests_come_from() {
        let (_, count) = asked(|| strings::money(15_050));
        assert_eq!(count, 1);
        let (_, count) = asked(|| strings::row("kafa", 15_050));
        assert_eq!(count, 4);
        // Tekst nastane tek kad ga neko zatraži.
        let (made, count) = asked(|| padded::row("kafa", 15_050));
        assert_eq!(count, 0);
        assert_eq!(made.to_string(), strings::row("kafa", 15_050));
    }

    #[test]
    fn same_text_for_many_amounts() {
        let amounts = (0..2_000).chain([9_999_999, 123_456_789, u32::MAX]);
        for para in amounts {
            let text = strings::money(para);
            assert_eq!(bare::money(para).to_string(), text);
            let money = padded::money(para);
            assert_eq!(money.to_string(), text);
            // Svaki zahtev iz zagrada važi isto kao za običan tekst.
            assert_eq!(format!("{money:>14}"), format!("{text:>14}"));
            assert_eq!(format!("{money:*<14}"), format!("{text:*<14}"));
            assert_eq!(format!("{money:^14}"), format!("{text:^14}"));
            assert_eq!(format!("{money:.3}"), format!("{text:.3}"));
        }
        assert_eq!(padded::money(u32::MAX).to_string().len(), 11);
    }

    /// `write!` za svako {} pravi nove zahteve, a stari ostanu nepročitani.
    #[test]
    fn width_is_dropped_by_write_and_kept_by_passing_f() {
        struct Drops(&'static str);
        impl Display for Drops {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                write!(f, "{}", self.0)
            }
        }
        struct Passes(&'static str);
        impl Display for Passes {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                self.0.fmt(f)
            }
        }
        struct Both(u32);
        impl Display for Both {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                (self.0 / 100).fmt(f)?;
                f.write_str(".")?;
                (self.0 % 100).fmt(f)
            }
        }
        assert_eq!(format!("[{:>6}]", Drops("rsd")), "[rsd]");
        assert_eq!(format!("[{:>6}]", Passes("rsd")), "[   rsd]");
        // Prosleđivanje u više delova: širina važi za svaki posebno.
        assert_eq!(format!("[{:>6}]", Both(15_050)), "[   150.    50]");
    }

    /// Širina nad tuđim tipom koji je ne poštuje: preko teksta.
    #[test]
    fn spaces_can_be_added_outside() {
        let text = bare::money(15_050).to_string();
        assert_eq!(format!("{text:>9}"), "   150.50");
    }

    /// Izveden `Debug` prosledi zahtev svakom polju posebno.
    #[test]
    fn derived_debug_passes_width_to_fields() {
        assert_eq!(format!("[{:>4?}]", Some(5)), "[Some(   5)]");
    }

    /// Tipovi iz std: adresa poštuje širinu, putanja takođe.
    #[test]
    fn standard_library() {
        let home = std::net::Ipv4Addr::LOCALHOST;
        assert_eq!(format!("[{home:>12}]"), "[   127.0.0.1]");
        let path = std::path::Path::new("a.txt");
        assert_eq!(format!("[{:>7}]", path.display()), "[  a.txt]");
        // `char::to_uppercase` vraća tip sa `Display`, a ne `String`.
        let (upper, count) = asked(|| 'š'.to_uppercase());
        assert_eq!((format!("{upper}").as_str(), count), ("Š", 0));
    }

    /// Slika „Uputstvo, a ne tekst“: ništa dok se ne ispiše, pa svaki put.
    #[test]
    fn work_happens_at_every_print() {
        struct Seen<'a>(&'a Cell<u32>);
        impl Display for Seen<'_> {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                self.0.set(self.0.get() + 1);
                f.pad("red")
            }
        }
        let count = Cell::new(0);
        let made = Seen(&count);
        assert_eq!(count.get(), 0);
        let mut out = String::new();
        write!(out, "{made} {made}").unwrap();
        assert_eq!((out.as_str(), count.get()), ("red red", 2));
        let text = made.to_string();
        assert_eq!(
            (format!("{text} {text}"), count.get()),
            ("red red".into(), 3)
        );
        // Isto uputstvo ide i u bajtove, na primer u fajl.
        use std::io::Write as _;
        let mut bytes = Vec::new();
        write!(bytes, "{made}").unwrap();
        assert_eq!(bytes, b"red");
    }

    /// Zamena za `fmt::from_fn`, i njom napravljeno spajanje.
    #[test]
    fn from_a_closure() {
        struct FromFn<F>(F);
        impl<F> Display for FromFn<F>
        where
            F: Fn(&mut fmt::Formatter<'_>) -> fmt::Result,
        {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                (self.0)(f)
            }
        }
        fn join<'a, T: Display>(items: &'a [T], sep: &'a str) -> impl Display + 'a {
            FromFn(move |f: &mut fmt::Formatter<'_>| {
                for (i, item) in items.iter().enumerate() {
                    if i > 0 {
                        f.write_str(sep)?;
                    }
                    write!(f, "{item}")?;
                }
                Ok(())
            })
        }
        let mut out = String::with_capacity(40);
        let (_, count) = asked(|| write!(out, "{}", join(&[3, 5, 8], ", ")));
        assert_eq!((out.as_str(), count), ("3, 5, 8", 0));
        assert_eq!(join::<u8>(&[], ", ").to_string(), "");
    }
}
