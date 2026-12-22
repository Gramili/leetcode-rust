//! Layered architecture: ista prodaja stiže sa sajta i telefonom. Pravila u
//! svakoj obradi, zajednička samo cena, i tri sloja.

pub mod in_handlers;
pub mod layers;
pub mod shared_rule;

#[cfg(test)]
mod tests {
    use super::layers::{data, logic, presentation};
    use super::{in_handlers, shared_rule};

    /// Pet komada, sajt traži 3, telefon 4.
    #[test]
    fn page_example() {
        let mut db = in_handlers::Db {
            left: 5,
            sold: vec![],
        };
        assert_eq!(in_handlers::web("qty=3", &mut db), "200 1350");
        assert_eq!(in_handlers::phone(4, &mut db), "naplati 2000");
        assert_eq!(db.left, -2);

        let mut db = shared_rule::Db {
            left: 5,
            sold: vec![],
        };
        assert_eq!(shared_rule::web("qty=3", &mut db), "200 1350");
        assert_eq!(shared_rule::phone(4, &mut db), "naplati 1800");
        assert_eq!(db.left, -2);

        let mut db = data::Db {
            left: 5,
            sold: vec![],
        };
        assert_eq!(presentation::web("qty=3", &mut db), "200 1350");
        assert_eq!(presentation::phone(4, &mut db), "reci da nema");
        assert_eq!((db.left, db.sold), (2, vec![1350]));
    }

    /// Logika se proverava bez ijednog zahteva i bez ijednog teksta.
    #[test]
    fn logic_alone() {
        let mut db = data::Db {
            left: 10,
            sold: vec![],
        };
        assert!(matches!(logic::place(2, &mut db), Ok(1000)));
        assert!(matches!(logic::place(3, &mut db), Ok(1350)));
        assert!(logic::place(0, &mut db).is_err());
        assert!(logic::place(6, &mut db).is_err());
        assert!(matches!(logic::place(5, &mut db), Ok(2250)));
        assert_eq!(db.left, 0);
    }

    /// U slojevima oba ulaza uvek daju isti iznos i nikad ispod nule.
    #[test]
    fn both_entries_agree() {
        for left in 0..8 {
            for qty in 0..9 {
                let mut a = data::Db { left, sold: vec![] };
                let mut b = data::Db { left, sold: vec![] };
                presentation::web(&format!("qty={qty}"), &mut a);
                presentation::phone(qty, &mut b);
                assert_eq!((a.left, &a.sold), (b.left, &b.sold));
                assert!(a.left >= 0);
            }
        }
        let mut db = data::Db {
            left: 5,
            sold: vec![],
        };
        assert_eq!(presentation::web("tri", &mut db), "400 nije broj");
    }
}
