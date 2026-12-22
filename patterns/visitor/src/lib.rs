//! Visitor (GoF, Behavioral): dve operacije nad delovima dokumenta. Niz
//! provera tipa, visitor sa dvostrukim pozivom, i `enum` sa `match`.

pub mod downcast;
pub mod matching;
pub mod visitor;

#[cfg(test)]
mod tests {
    use super::matching::Block as E;
    use super::{downcast as d, matching, visitor as v};
    use std::any::Any;

    /// Isti dokument u druga dva oblika.
    fn to_any(block: &E) -> Box<dyn Any> {
        match block {
            E::Heading(t) => Box::new(d::Heading(t.clone())),
            E::Paragraph(t) => Box::new(d::Paragraph(t.clone())),
            E::Quote(t) => Box::new(d::Quote(t.clone())),
            E::Image(t) => Box::new(d::Image(t.clone())),
            E::Group(items) => Box::new(d::Group(items.iter().map(to_any).collect())),
        }
    }

    fn to_visited(block: &E) -> Box<dyn v::Block> {
        match block {
            E::Heading(t) => Box::new(v::Heading(t.clone())),
            E::Paragraph(t) => Box::new(v::Paragraph(t.clone())),
            E::Quote(t) => Box::new(v::Quote(t.clone())),
            E::Image(t) => Box::new(v::Image(t.clone())),
            E::Group(items) => Box::new(v::Group(items.iter().map(to_visited).collect())),
        }
    }

    fn page() -> E {
        E::Group(vec![
            E::Heading("Pita sa sirom".into()),
            E::Group(vec![
                E::Paragraph("umesi testo".into()),
                E::Quote("polako peci".into()),
            ]),
            E::Image("pita".into()),
        ])
    }

    /// Primer sa stranice: niz provera preskoči citat.
    #[test]
    fn page_example() {
        assert_eq!(d::words(&*to_any(&page())), 5);
        assert_eq!(v::words(&*to_visited(&page())), 7);
        assert_eq!(matching::words(&page()), 7);
    }

    #[test]
    fn markdown_is_the_same_everywhere() {
        let want = ["# Pita sa sirom", "umesi testo", "> polako peci", "![pita]"];
        assert_eq!(d::markdown(&*to_any(&page())), want);
        assert_eq!(v::markdown(&*to_visited(&page())), want);
        assert_eq!(matching::markdown(&page()), want);
    }

    #[test]
    fn empty_document() {
        let empty = E::Group(Vec::new());
        assert_eq!(matching::words(&empty), 0);
        assert!(v::markdown(&*to_visited(&empty)).is_empty());
    }

    /// Tuđa operacija: nov posetilac, bez izmene delova dokumenta.
    #[test]
    fn foreign_operation() {
        #[derive(Default)]
        struct Images(Vec<String>);
        impl v::Visitor for Images {
            fn heading(&mut self, _: &str) {}
            fn paragraph(&mut self, _: &str) {}
            fn quote(&mut self, _: &str) {}
            fn image(&mut self, text: &str) {
                self.0.push(text.to_string());
            }
        }
        let mut images = Images::default();
        to_visited(&page()).accept(&mut images);
        assert_eq!(images.0, ["pita"]);
    }

    /// Tuđ deo dokumenta: visitor ga prima samo ako se predstavi kao neka
    /// od postojećih vrsta. Grana `_` u `match` ga prećuti.
    #[test]
    fn foreign_block_and_wildcard_trap() {
        struct Signature;
        impl v::Block for Signature {
            fn accept(&self, visitor: &mut dyn v::Visitor) {
                visitor.paragraph("tvoj kuvar");
            }
        }
        assert_eq!(v::words(&Signature), 2);

        fn lazy(block: &E) -> usize {
            match block {
                E::Heading(t) | E::Paragraph(t) => t.split_whitespace().count(),
                E::Group(items) => items.iter().map(lazy).sum(),
                _ => 0,
            }
        }
        assert_eq!(lazy(&page()), 5);
    }

    /// Svi dokumenti od do četiri dela, sa delom u grupi i bez nje.
    #[test]
    fn solutions_agree() {
        for len in 0..=4u32 {
            for code in 0..8usize.pow(len) {
                let blocks = (0..len).map(|i| {
                    let kind = code / 8usize.pow(i) % 8;
                    let text = "a b c"[..1 + 2 * (i as usize % 3)].to_string();
                    let leaf = match kind % 4 {
                        0 => E::Heading(text),
                        1 => E::Paragraph(text),
                        2 => E::Quote(text),
                        _ => E::Image(text),
                    };
                    if kind < 4 { leaf } else { E::Group(vec![leaf]) }
                });
                let document = E::Group(blocks.collect());
                let want = matching::words(&document);
                assert_eq!(v::words(&*to_visited(&document)), want);
                let lines = matching::markdown(&document);
                assert_eq!(v::markdown(&*to_visited(&document)), lines);
                assert_eq!(d::markdown(&*to_any(&document)), lines);
                let quotes = lines.iter().any(|line| line.starts_with('>'));
                assert_eq!(d::words(&*to_any(&document)) == want, !quotes);
            }
        }
    }
}
