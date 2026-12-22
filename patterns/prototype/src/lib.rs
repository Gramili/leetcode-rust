//! Prototype (GoF, Creational): nov izveštaj po šablonu. Isti primer sa
//! ručnim prepisivanjem polja, sa `Clone` i registrom, i sa spiskom koji se
//! deli dok se ne promeni.

pub mod manual;
pub mod prototype;
pub mod shared;

#[cfg(test)]
mod tests {
    use super::prototype::*;
    use super::{manual, shared};
    use std::rc::Rc;

    fn words(list: &[&str]) -> Vec<String> {
        list.iter().map(|w| w.to_string()).collect()
    }

    fn catalog(currency: &str, columns: &[&str]) -> Catalog {
        let mut catalog = Catalog::default();
        let report = Report {
            title: "Mesečni".to_string(),
            currency: currency.to_string(),
            columns: words(columns),
        };
        catalog.register("mesečni", report);
        catalog
    }

    fn by_hand(currency: &str, columns: &[&str], title: &str, extra: &[&str]) -> String {
        let template = manual::Report {
            title: "Mesečni".to_string(),
            currency: currency.to_string(),
            columns: words(columns),
        };
        manual::quarterly(&template, title, extra).describe()
    }

    fn shared_template(currency: &str, columns: &[&str]) -> shared::Report {
        shared::Report {
            title: "Mesečni".to_string(),
            currency: currency.to_string(),
            columns: Rc::new(words(columns)),
        }
    }

    /// Primer sa stranice: ručna kopija vrati valutu na dinar.
    #[test]
    fn page_example() {
        let columns = ["datum", "iznos"];
        let catalog = catalog("EUR", &columns);
        let report = quarterly(&catalog, "mesečni", "Q2", &["porez"]).unwrap();
        assert_eq!(report.describe(), "Q2: datum, iznos, porez [EUR]");
        // Šablon je ostao kakav je bio.
        let next = catalog.make("mesečni").unwrap();
        assert_eq!(next.describe(), "Mesečni: datum, iznos [EUR]");

        let template = shared_template("EUR", &columns);
        let report = shared::quarterly(&template, "Q2", &["porez"]);
        assert_eq!(report.describe(), "Q2: datum, iznos, porez [EUR]");
        assert_eq!(template.describe(), "Mesečni: datum, iznos [EUR]");

        assert_eq!(
            by_hand("EUR", &columns, "Q2", &["porez"]),
            "Q2: datum, iznos, porez [RSD]"
        );
    }

    /// Za dinarski šablon se propust ne vidi.
    #[test]
    fn default_currency_hides_the_mistake() {
        assert_eq!(by_hand("RSD", &["iznos"], "Q1", &[]), "Q1: iznos [RSD]");
    }

    #[test]
    fn unknown_template() {
        assert!(quarterly(&catalog("EUR", &[]), "godišnji", "Q1", &[]).is_none());
    }

    /// Deljen spisak se prepisuje tek pri prvoj izmeni, i samo tada.
    #[test]
    fn shared_list_is_copied_on_first_change() {
        let template = shared_template("EUR", &["datum"]);
        let mut report = template.clone();
        assert!(Rc::ptr_eq(&template.columns, &report.columns));
        assert_eq!(Rc::strong_count(&template.columns), 2);

        report.add_column("porez");
        assert!(!Rc::ptr_eq(&template.columns, &report.columns));
        assert_eq!(Rc::strong_count(&template.columns), 1);

        // Druga izmena radi na istom mestu: vlasnik je sada jedan.
        let before = Rc::as_ptr(&report.columns);
        report.add_column("kupac");
        assert_eq!(before, Rc::as_ptr(&report.columns));
        assert_eq!(template.columns.len(), 1);
    }

    /// Zamka iz taba „Dublje“: `clone` prepiše pokazivač, a ne sadržaj.
    #[test]
    fn shared_mutable_list_leaks_into_the_template() {
        use std::cell::RefCell;
        #[derive(Clone)]
        struct Shallow {
            columns: Rc<RefCell<Vec<&'static str>>>,
        }
        let template = Shallow {
            columns: Rc::new(RefCell::new(vec!["datum"])),
        };
        let copy = template.clone();
        copy.columns.borrow_mut().push("porez");
        assert_eq!(*template.columns.borrow(), ["datum", "porez"]);

        // Isto radi i `vec![x; n]`, jer i on zove `clone`.
        let first = Rc::new(RefCell::new(0));
        let cells = vec![first; 3];
        *cells[0].borrow_mut() = 7;
        assert_eq!(*cells[2].borrow(), 7);
    }

    /// Prototipovi različitih tipova iza jednog trait-a: `Clone` ne može u
    /// `dyn`, pa trait dobija svoju metodu za kopiranje.
    #[test]
    fn boxed_prototypes() {
        trait Shape {
            fn copy_box(&self) -> Box<dyn Shape>;
            fn area(&self) -> u32;
        }
        #[derive(Clone)]
        struct Square(u32);
        impl Shape for Square {
            fn copy_box(&self) -> Box<dyn Shape> {
                Box::new(self.clone())
            }
            fn area(&self) -> u32 {
                self.0 * self.0
            }
        }
        let prototype: Box<dyn Shape> = Box::new(Square(3));
        assert_eq!(prototype.copy_box().area(), 9);
    }
}
