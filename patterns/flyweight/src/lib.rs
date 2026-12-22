//! Flyweight (GoF, Structural): slova na strani dele sliku svog oblika.
//! Isti primer sa slikom uz svako slovo, sa deljenjem kroz `Rc` i sa
//! rednim brojem u tabeli.
//!
//! Deljena slika se ne može izmeniti preko jednog vlasnika:
//!
//! ```compile_fail,E0594
//! use pat_flyweight::shared::GlyphFactory;
//! let mut factory = GlyphFactory::default();
//! let glyph = factory.get('A');
//! glyph.pixels[0] = 255;
//! ```

pub mod copies;
pub mod indexed;
pub mod shared;

#[cfg(test)]
mod tests {
    use super::indexed::Page;
    use super::shared::GlyphFactory;
    use super::{copies, indexed, shared};
    use std::mem::size_of;
    use std::rc::Rc;

    fn all_bytes(text: &str) -> [usize; 3] {
        let mut factory = GlyphFactory::default();
        let placed = shared::typeset(text, &mut factory);
        [
            copies::bytes(&copies::typeset(text)),
            shared::bytes(&placed, &factory),
            Page::typeset(text).expect("malo različitih slova").bytes(),
        ]
    }

    /// Primer sa stranice: 13 slova, 5 različitih.
    #[test]
    fn page_example() {
        assert_eq!(all_bytes("ANA BERE BANANE"), [3432, 1508, 1352]);
    }

    /// Brojevi koji stoje u tekstu stranice.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<copies::Glyph>(), 260);
        assert_eq!(size_of::<copies::Placed>(), 264);
        assert_eq!(size_of::<shared::Placed>(), 16);
        assert_eq!(size_of::<indexed::Placed>(), 4);
        // Dva brojača koje `Rc` drži uz svaku sliku.
        assert_eq!(size_of::<(usize, usize, shared::Glyph)>(), 280);
    }

    /// Kad je svako slovo drugačije, `Rc` troši više od kopija.
    #[test]
    fn nothing_to_share() {
        let [copies, shared, indexed] = all_bytes("ABCDEFG");
        assert_eq!((copies, shared, indexed), (1848, 1932, 1848));
    }

    #[test]
    fn same_letter_is_the_same_object() {
        let mut factory = GlyphFactory::default();
        let placed = shared::typeset("ANA", &mut factory);
        assert!(Rc::ptr_eq(&placed[0].glyph, &placed[2].glyph));
        assert!(!Rc::ptr_eq(&placed[0].glyph, &placed[1].glyph));
        // Dve pojave slova i fabrika.
        assert_eq!(Rc::strong_count(&placed[0].glyph), 3);
        // Slova nadžive fabriku; fabrika nadživi slova.
        drop(factory);
        assert_eq!(placed[1].glyph.letter, 'N');
    }

    /// Sva tri rešenja na istim mestima imaju istu sliku.
    #[test]
    fn same_pictures_everywhere() {
        for text in ["", "A", "ANA BERE BANANE", "čaša ČAŠA", "  x  x"] {
            let copied = copies::typeset(text);
            let shared = shared::typeset(text, &mut GlyphFactory::default());
            let page = Page::typeset(text).expect("malo različitih slova");
            assert_eq!(copied.len(), shared.len());
            assert_eq!(copied.len(), page.placed().len());
            for ((c, s), p) in copied.iter().zip(&shared).zip(page.placed()) {
                assert_eq!((c.x, c.glyph.letter), (s.x, s.glyph.letter));
                assert_eq!((c.x, c.glyph.letter), (p.x, page.image(p).letter));
                assert_eq!(c.glyph.pixels, s.glyph.pixels);
                assert_eq!(c.glyph.pixels, page.image(p).pixels);
            }
        }
    }

    /// `make_mut` odvaja kopiju kad slika ima više vlasnika.
    #[test]
    fn make_mut_separates() {
        let mut one = Rc::new(String::from("A"));
        let other = Rc::clone(&one);
        Rc::make_mut(&mut one).push('!');
        assert_eq!((one.as_str(), other.as_str()), ("A!", "A"));
    }
}
