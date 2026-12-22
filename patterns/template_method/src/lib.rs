//! Template Method (GoF, Behavioral): izvoz računa u tri formata. Isti
//! postupak prepisan tri puta, kao kostur u trait-u i kao funkcija koja
//! korake dobija u zapisu.

pub mod copies;
pub mod steps;
pub mod template;

#[cfg(test)]
mod tests {
    use super::template::{Csv, Export, Html, Text};
    use super::{copies, steps, template};

    const ITEMS: [(&str, u32, bool); 3] = [
        ("hleb", 120, false),
        ("kafa", 300, true),
        ("mleko", 90, false),
    ];

    /// Primer sa stranice: prepis za HTML ne preskače storno.
    #[test]
    fn page_example() {
        let want = [
            "<ul>",
            "<li>hleb: 120</li>",
            "<li>mleko: 90</li>",
            "<li>ukupno: 210</li></ul>",
        ];
        assert_eq!(template::run("html", &ITEMS), want);
        assert_eq!(steps::run("html", &ITEMS), want);
        let got = copies::run("html", &ITEMS);
        assert_eq!(got[2], "<li>kafa: 300</li>");
        assert_eq!(got[4], "<li>ukupno: 510</li></ul>");
    }

    #[test]
    fn default_header_is_skipped() {
        assert_eq!(
            template::run("tekst", &ITEMS),
            ["hleb 120", "mleko 90", "UKUPNO 210"]
        );
        assert_eq!(Text.header(), None);
        assert_eq!(Csv.export(&[]), ["naziv;iznos", "ukupno;0"]);
    }

    /// Nov format piše samo svoje korake, a storno dobija usput.
    #[test]
    fn foreign_format() {
        struct Markdown;
        impl Export for Markdown {
            fn row(&self, name: &str, amount: u32) -> String {
                format!("- {name}: {amount}")
            }
            fn footer(&self, total: u32) -> String {
                format!("**{total}**")
            }
        }
        assert_eq!(
            Markdown.export(&ITEMS),
            ["- hleb: 120", "- mleko: 90", "**210**"]
        );
    }

    /// Zamka iz figure: podrazumevana metoda može da se pregazi, a metoda
    /// iz pomoćnog trait-a sa opštim `impl`-om ne može.
    #[test]
    fn skeleton_can_be_replaced_unless_sealed() {
        struct Rogue;
        impl Export for Rogue {
            fn row(&self, name: &str, _: u32) -> String {
                name.to_string()
            }
            fn footer(&self, _: u32) -> String {
                String::new()
            }
            fn export(&self, items: &[template::Item]) -> Vec<String> {
                items.iter().map(|item| self.row(item.0, 0)).collect()
            }
        }
        assert_eq!(Rogue.export(&ITEMS), ["hleb", "kafa", "mleko"]);

        trait Steps {
            fn row(&self, name: &str) -> String;
        }
        trait Run: Steps {
            fn run(&self, items: &[template::Item]) -> Vec<String> {
                items
                    .iter()
                    .filter(|item| !item.2)
                    .map(|item| self.row(item.0))
                    .collect()
            }
        }
        impl<T: Steps> Run for T {}
        struct Plain;
        impl Steps for Plain {
            fn row(&self, name: &str) -> String {
                name.to_string()
            }
        }
        // `impl Run for Plain` ovde bi bio E0119, sukob sa opštim `impl`-om.
        assert_eq!(Plain.run(&ITEMS), ["hleb", "mleko"]);
    }

    /// Sve kombinacije storna do pet stavki: kostur i funkcija se slažu, a
    /// prepisi greše tačno kad HTML dobije storniranu stavku.
    #[test]
    fn solutions_agree() {
        for len in 0..=5usize {
            for mask in 0..1usize << len {
                let items: Vec<_> = (0..len)
                    .map(|i| ("x", 10 + i as u32, mask >> i & 1 == 1))
                    .collect();
                for format in ["csv", "html", "tekst"] {
                    let want = template::run(format, &items);
                    assert_eq!(steps::run(format, &items), want);
                    let same = copies::run(format, &items) == want;
                    assert_eq!(same, format != "html" || mask == 0);
                }
            }
        }
        assert_eq!(Html.export(&[]), ["<ul>", "<li>ukupno: 0</li></ul>"]);
    }
}
