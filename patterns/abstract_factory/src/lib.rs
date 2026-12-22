//! Abstract Factory (GoF, Creational): prozor sa dugmetom, poljem i kućicom
//! u svetloj i tamnoj temi. Isti primer kad svaki deo bira temu sam, sa
//! fabrikom porodice i sa temom kao podatkom.

pub mod abstract_factory;
pub mod palette;
pub mod scattered;

#[cfg(test)]
mod tests {
    use super::abstract_factory::*;
    use super::{palette, scattered};

    const ALL: [&str; 3] = ["dugme", "kućica", "polje"];

    fn by_factory(theme: &str, parts: &[&str]) -> usize {
        unreadable(&*factory_for(theme).unwrap(), parts)
    }

    fn by_palette(theme: &str, parts: &[&str]) -> usize {
        palette::unreadable(palette::palette_for(theme).unwrap(), parts)
    }

    /// Primer sa stranice: u tamnoj temi se tekst kućice ne vidi.
    #[test]
    fn page_example() {
        assert_eq!(scattered::unreadable(scattered::Theme::Dark, &ALL), 1);
        assert_eq!(by_factory("tamna", &ALL), 0);
        assert_eq!(by_palette("tamna", &ALL), 0);
        // Kućica: tekst 10 na podlozi 14.
        let look = scattered::checkbox(scattered::window(scattered::Theme::Dark));
        assert_eq!((look.text, look.back), (10, 14));
    }

    /// Greška se ne vidi dok se radi u svetloj temi.
    #[test]
    fn light_theme_hides_the_mistake() {
        assert_eq!(scattered::unreadable(scattered::Theme::Light, &ALL), 0);
        assert_eq!(by_factory("svetla", &ALL), 0);
        assert_eq!(by_palette("svetla", &ALL), 0);
    }

    #[test]
    fn unknown_theme_and_empty_window() {
        assert!(factory_for("plava").is_none());
        assert!(palette::palette_for("plava").is_none());
        assert_eq!(by_factory("tamna", &[]), 0);
    }

    /// Fabrika i podaci daju iste boje za svaki deo.
    #[test]
    fn factory_agrees_with_palette() {
        for theme in ["svetla", "tamna"] {
            let gui = factory_for(theme).unwrap();
            let p = palette::palette_for(theme).unwrap();
            let pairs = [
                (gui.button().paint(), palette::button(p)),
                (gui.field().paint(), palette::field(p)),
                (gui.checkbox().paint(gui.window()), palette::checkbox(p)),
            ];
            for (a, b) in pairs {
                assert_eq!((a.text, a.back), (b.text, b.back));
            }
        }
    }

    /// Nova tema ne traži izmenu nijedne postojeće fabrike ni klijenta.
    #[test]
    fn foreign_theme() {
        struct Plain;
        impl Button for Plain {
            fn paint(&self) -> Look {
                Look { text: 0, back: 100 }
            }
        }
        impl Field for Plain {
            fn paint(&self) -> Look {
                Look { text: 100, back: 0 }
            }
        }
        impl Checkbox for Plain {
            fn paint(&self, window: u8) -> Look {
                Look {
                    text: 100,
                    back: window,
                }
            }
        }
        struct Contrast;
        impl GuiFactory for Contrast {
            fn window(&self) -> u8 {
                0
            }
            fn button(&self) -> Box<dyn Button> {
                Box::new(Plain)
            }
            fn field(&self) -> Box<dyn Field> {
                Box::new(Plain)
            }
            fn checkbox(&self) -> Box<dyn Checkbox> {
                Box::new(Plain)
            }
        }
        assert_eq!(unreadable(&Contrast, &ALL), 0);
    }

    /// Varijanta sa pridruženim tipovima: porodica je deo tipa, bez `Box`.
    #[test]
    fn associated_types_need_no_box() {
        trait Family {
            type Button: Button;
            fn button(&self) -> Self::Button;
        }
        struct Loud;
        impl Button for Loud {
            fn paint(&self) -> Look {
                Look { text: 0, back: 100 }
            }
        }
        struct LoudFamily;
        impl Family for LoudFamily {
            type Button = Loud;
            fn button(&self) -> Loud {
                Loud
            }
        }
        fn contrast<F: Family>(family: &F) -> u8 {
            let look = family.button().paint();
            look.text.abs_diff(look.back)
        }
        assert_eq!(contrast(&LoudFamily), 100);
    }
}
