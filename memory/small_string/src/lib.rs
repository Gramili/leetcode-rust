//! Small string optimization: kratak tekst u samoj vrednosti, bez heap-a.

pub mod growing;
pub mod inline;
pub mod many;
pub mod plain;

/// Broji traženja memorije u svojoj niti.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local!(static BLOCKS: Cell<usize> = const { Cell::new(0) });

    struct Counting;
    // SAFETY: sav posao radi `System`; ovde se samo broji. `realloc` je
    // podrazumevan, pa se svako povećanje vidi kao novo traženje.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            BLOCKS.set(BLOCKS.get() + 1);
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat i broj traženih blokova.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, usize) {
        BLOCKS.set(0);
        let out = work();
        (out, BLOCKS.get())
    }
}

#[cfg(test)]
mod tests {
    use super::growing::Small;
    use super::heap::count;
    use super::*;

    const LONG: &str = "aleksandra.savic";

    fn on_heap(s: &Small) -> bool {
        matches!(s, Small::Heap(_))
    }

    #[test]
    fn page_example() {
        assert_eq!(plain::run("marija"), "marija: 24 + 6");
        assert_eq!(inline::run("marija"), "marija: 24 + 0");
        assert_eq!(inline::run(LONG), format!("{LONG}: 24 + 16"));
        assert_eq!(growing::run("marija"), "marija@primer.test true");
        assert_eq!(growing::run("ana"), "ana@primer.test false");
        assert_eq!(growing::run(LONG), format!("{LONG}@primer.test true"));
        assert_eq!(many::run("marija"), "bajtova: 12");
    }

    /// `String` traži blok za svako slovo više od nule, i nema
    /// poseban oblik za kratak tekst.
    #[test]
    fn std_string_always_asks() {
        assert_eq!(count(|| String::from("a")).1, 1);
        assert_eq!(count(|| String::from("")).1, 0);
    }

    #[test]
    fn blocks_by_length() {
        for n in 0..=40 {
            let text = "a".repeat(n);
            let (s, blocks) = count(|| Small::new(&text));
            assert_eq!(blocks, usize::from(n > 15));
            assert_eq!(s.as_str(), text);
        }
    }

    /// Brojač ispod slike „Dopisivanje“, za sva tri puta.
    #[test]
    fn blocks_while_growing() {
        for (text, want) in [("ana", 0), ("marija", 1), (LONG, 2)] {
            let (s, blocks) = count(|| {
                let mut s = Small::new(text);
                s.push_str("@primer.test");
                s
            });
            assert_eq!(blocks, want);
            if let Small::Heap(h) = s {
                assert_eq!(h.capacity(), if want == 1 { 18 } else { 32 });
            }
        }
    }

    /// Prelazak traži mesta tačno po meri, pa se već sledeće
    /// dopisivanje opet seli.
    #[test]
    fn a_second_push_moves_again() {
        let mut s = Small::new("marija");
        s.push_str("@primer.test");
        let (_, blocks) = count(|| s.push_str("!"));
        assert_eq!(blocks, 1);
    }

    /// Niz od tri kratka teksta: jedan blok, a sa `String`-om četiri.
    #[test]
    fn a_list_is_one_block() {
        let (_, blocks) = count(|| {
            let new = many::Small::new;
            vec![new("marija"), new("tri"), new("niz")]
        });
        assert_eq!(blocks, 1);
        let (_, blocks) = count(|| {
            let new = String::from;
            vec![new("marija"), new("tri"), new("niz")]
        });
        assert_eq!(blocks, 4);
    }

    /// Premeštanje: slova `String`-a stoje, a slova iz `Inline` se sele.
    /// Kad su na heap-u, i `Small` ih ostavlja gde jesu.
    #[test]
    fn a_move_takes_the_letters_along() {
        let s = String::from("marija");
        let before = s.as_ptr();
        let boxed = Box::new(s);
        assert_eq!(boxed.as_ptr(), before);
        for text in ["marija", LONG] {
            let s = Small::new(text);
            let before = s.as_str().as_ptr();
            let list = Box::new(s);
            assert_eq!(list.as_str().as_ptr() == before, on_heap(&list));
        }
    }

    /// Koliko staje, a koliko cela vrednost zauzme.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_from_the_page() {
        #[allow(dead_code)]
        enum Room<const N: usize> {
            Inline { len: u8, buf: [u8; N] },
            Heap(String),
        }
        assert_eq!(size_of::<String>(), 24);
        assert_eq!(size_of::<Small>(), 24);
        assert_eq!(size_of::<Room<15>>(), 24);
        assert_eq!(size_of::<Room<16>>(), 32);
        assert_eq!(size_of::<Room<30>>(), 32);
        assert_eq!(size_of::<Room<31>>(), 40);
    }

    /// Raspored sa slike: oznaka na mestu kapaciteta, pa dužina, pa
    /// slova. Nije obećan, nego pročitan sa ovog prevodioca.
    #[test]
    #[cfg(all(target_pointer_width = "64", target_endian = "little"))]
    fn the_bytes_on_the_picture() {
        // SAFETY: vrednost ima 24 bajta, i u oba oblika su svi upisani:
        // oznaka, dužina i 15 bajtova, odnosno tri broja `String`-a.
        let raw = |s: &Small| unsafe { std::ptr::from_ref(s).cast::<[u8; 24]>().read() };
        let bytes = raw(&Small::new("marija"));
        assert_eq!(bytes[..8], (1u64 << 63).to_ne_bytes());
        assert_eq!(bytes[8], 6);
        assert_eq!(&bytes[9..], b"marija\0\0\0\0\0\0\0\0\0");
        let s = Small::new(LONG);
        let bytes = raw(&s);
        assert_eq!(bytes[..8], 16u64.to_ne_bytes());
        assert_eq!(bytes[8..16], (s.as_str().as_ptr() as usize).to_ne_bytes());
        assert_eq!(bytes[16..], 16u64.to_ne_bytes());
    }

    /// Slučajno dopisivanje, i slova od dva i tri bajta: uvek isto što
    /// i `String`, a na heap-u je tačno od 16. bajta.
    #[test]
    fn same_as_string() {
        let mut seed = 7u64;
        for _ in 0..2_000 {
            let (mut small, mut plain) = (Small::new(""), String::new());
            for _ in 0..12 {
                seed = seed * 48271 % 2147483647;
                let more = ["a", "š", "€", "ab", "", "niz"][(seed % 6) as usize];
                small.push_str(more);
                plain.push_str(more);
                assert_eq!(small.as_str(), plain);
                assert_eq!(on_heap(&small), plain.len() > 15);
            }
        }
    }
}
