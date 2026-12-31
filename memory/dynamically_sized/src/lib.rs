//! Dynamically sized types: `[T]`, `str` i `dyn Trait`, i pokazivač od dva dela.
//!
//! Tip bez poznate veličine ne može da bude lokalna promenljiva:
//!
//! ```compile_fail,E0277
//! let word: str = *"tekst";
//! ```
//!
//! ni element `Vec`-a:
//!
//! ```compile_fail,E0277
//! let words: Vec<str> = Vec::new();
//! ```
//!
//! ni tip kome se veličina pita bez vrednosti:
//!
//! ```compile_fail,E0277
//! std::mem::size_of::<str>();
//! ```
//!
//! Pokazivač ima mesta samo za jedan dodatni deo, pa `&str` ne postaje
//! `&dyn Display`:
//!
//! ```compile_fail,E0277
//! let word: &str = "tekst";
//! let any: &dyn std::fmt::Display = word;
//! ```
//!
//! Pogled na taj pogled postaje:
//!
//! ```
//! let word: &str = "tekst";
//! let any: &dyn std::fmt::Display = &word;
//! assert_eq!(any.to_string(), "tekst");
//! ```
//!
//! U traitu je `Self` bez uslova `Sized`, pa metoda sa `self` po vrednosti
//! i telom mora da ga zatraži:
//!
//! ```compile_fail,E0277
//! trait Keep {
//!     fn keep(self) {}
//! }
//! ```

pub mod measured;
pub mod packet;
pub mod relaxed;

#[cfg(test)]
mod tests {
    use super::*;
    use std::fmt::Display;
    use std::mem::offset_of;
    use std::path::Path;
    use std::rc::Rc;
    use std::sync::Arc;

    #[test]
    fn page_example() {
        assert_eq!(measured::run(5), 20 + 5 + 8);
        assert_eq!(relaxed::run(5), 16 + 21);
        assert_eq!(packet::run(5), 8 + 12);
        assert_eq!(measured::run(3), 12 + 3 + 1);
        assert_eq!(packet::run(3), 3 + 8);
    }

    #[test]
    fn every_input_from_the_page() {
        for n in 1..=9 {
            let any = if n > 4 { 8 } else { 1 };
            assert_eq!(measured::run(n), 5 * n + any);
            assert_eq!(relaxed::run(n), 32 + n);
            assert_eq!(packet::run(n), if n > 4 { 20 } else { 11 });
        }
    }

    /// Tabela sa stranice: pokazivač ima dva dela, ma ko ga držao.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn every_pointer_to_such_a_type_has_two_parts() {
        assert_eq!(size_of::<&u64>(), 8);
        assert_eq!(size_of::<&[u8; 100]>(), 8);
        assert_eq!(size_of::<&[u32]>(), 16);
        assert_eq!(size_of::<&str>(), 16);
        assert_eq!(size_of::<&dyn Display>(), 16);
        assert_eq!(size_of::<&mut [u32]>(), 16);
        assert_eq!(size_of::<*const str>(), 16);
        assert_eq!(size_of::<Box<str>>(), 16);
        assert_eq!(size_of::<Rc<str>>(), 16);
        assert_eq!(size_of::<Arc<dyn Display>>(), 16);
        assert_eq!(size_of::<&Path>(), 16);
        assert_eq!(size_of::<Box<packet::Packet<[u8; 8]>>>(), 8);
        assert_eq!(size_of::<Box<packet::Packet<[u8]>>>(), 16);
        assert_eq!(size_of::<Box<packet::Packet<dyn Display>>>(), 16);
    }

    /// Mesta sa trake bajtova: `id` na 0, podaci od 4, pa popuna.
    #[test]
    fn where_the_fields_are() {
        use packet::Packet;
        type Short = Packet<[u8; 3]>;
        type Long = Packet<[u8; 8]>;
        assert_eq!((offset_of!(Short, id), offset_of!(Short, body)), (0, 4));
        assert_eq!((offset_of!(Long, id), offset_of!(Long, body)), (0, 4));
        assert_eq!((size_of::<Short>(), size_of::<Long>()), (8, 12));
    }

    /// Pretvaranje ne seli podatke: blok i adresa ostaju isti.
    #[test]
    fn only_the_pointer_changes() {
        let sized = Box::new(packet::Packet {
            id: 7,
            body: [1_u8; 8],
        });
        let before = std::ptr::from_ref(&*sized) as usize;
        let packet: Box<packet::Packet<[u8]>> = sized;
        assert_eq!(std::ptr::from_ref(&packet.id) as usize, before);
        assert_eq!((packet.id, packet.body.len()), (7, 8));
        assert_eq!(size_of_val(&*packet), 12);
        // Dva paketa različite dužine imaju isti tip, pa staju u isti Vec.
        let short: Box<packet::Packet<[u8]>> = Box::new(packet::Packet {
            id: 8,
            body: [1; 3],
        });
        let mut all: Vec<Box<packet::Packet<[u8]>>> = Vec::new();
        all.extend([packet, short]);
        let sizes: Vec<usize> = all.iter().map(|p| size_of_val(&**p)).collect();
        assert_eq!(sizes, [12, 8]);
    }

    /// Redosled delova sa trake bajtova. Nije obećan: ako test padne posle
    /// nadogradnje prevodioca, treba ispraviti sliku.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn the_second_part_is_the_length() {
        let packet: Box<packet::Packet<[u8]>> = Box::new(packet::Packet {
            id: 7,
            body: [1; 8],
        });
        // SAFETY: pokazivač na ovakvu strukturu je adresa i dužina.
        let words: [usize; 2] = unsafe { std::mem::transmute_copy(&packet) };
        assert_eq!(words, [std::ptr::from_ref(&packet.id) as usize, 8]);
    }

    /// Bez `?Sized` može da se preda `&word`, i to se prevede. Ali tada je
    /// izmeren pogled, a ne tekst.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn one_more_reference_measures_the_wrong_thing() {
        fn weigh<T>(item: &T) -> usize {
            size_of::<&T>() + size_of_val(item)
        }
        let word: &str = "prevo";
        assert_eq!(relaxed::weigh(word), 16 + 5);
        assert_eq!(weigh(&word), 8 + 16);
    }

    /// Kad bi takvo polje bilo prvo, mesto drugog bi zavisilo od dužine.
    #[test]
    fn a_field_behind_the_tail_would_move() {
        #[repr(C)]
        struct Wrong<T> {
            body: T,
            id: u32,
        }
        assert_eq!(offset_of!(Wrong<[u8; 3]>, id), 4);
        assert_eq!(offset_of!(Wrong<[u8; 8]>, id), 8);
        let one = Wrong {
            body: [1_u8; 3],
            id: 7,
        };
        assert_eq!((one.body.len(), one.id), (3, 7));
    }

    /// `Rc<str>` se pravi od teksta čija se dužina sazna tek u radu.
    #[test]
    fn the_library_can_build_one_of_any_length() {
        for n in 0..=10 {
            let text: Rc<str> = Rc::from(&"prevodilac"[..n]);
            assert_eq!(size_of_val(&*text), n);
        }
    }
}
