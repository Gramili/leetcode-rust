//! Optimistic concurrency control: dva radnika otvore isti zapis, i drugi upis
//! tiho pregazi prvi. Upis celog obrasca, broj verzije uz ponovni pokušaj,
//! brava dok je obrazac otvoren, i jedna naredba koja menja samo svoje polje.

pub mod atomic;
pub mod last_write;
pub mod lock;
pub mod version;

#[cfg(test)]
mod tests {
    use super::{atomic, last_write, lock, version};
    use std::sync::Mutex;

    /// Svi redosledi: svaki radnik prvo otvori, pa sačuva.
    const ORDERS: [&str; 6] = ["aabb", "bbaa", "abab", "abba", "baab", "baba"];

    /// Radnik A menja cenu na 900, a radnik B prodaje 2 od 5 komada.
    fn naive(order: &str) -> (u32, u32) {
        use last_write::{Change, Db, Item};
        let (price, stock) = (1000, 5);
        let mut db = Db {
            item: Item { price, stock },
        };
        let mut forms = [None; 2];
        for who in order.chars() {
            let (i, change) = match who {
                'a' => (0, Change::Price(900)),
                _ => (1, Change::Sold(2)),
            };
            match forms[i] {
                None => forms[i] = Some(db.open()),
                Some(form) => db.save(change.apply(form).unwrap()),
            }
        }
        (db.item.price, db.item.stock)
    }

    fn row(price: u32, stock: u32) -> Mutex<version::Row> {
        let item = version::Item { price, stock };
        Mutex::new(version::Row { item, version: 1 })
    }

    /// Cena, lager, verzija i broj sukoba.
    fn versioned(order: &str) -> (u32, u32, u32, u32) {
        use version::Change;
        let db = row(1000, 5);
        let (mut seen, mut conflicts) = ([None; 2], 0);
        for who in order.chars() {
            let (i, change) = match who {
                'a' => (0, Change::Price(900)),
                _ => (1, Change::Sold(2)),
            };
            match seen[i] {
                None => seen[i] = Some(version::open(&db)),
                Some(old) => conflicts += version::edit(&db, old, change).unwrap() - 1,
            }
        }
        let end = version::open(&db);
        (end.item.price, end.item.stock, end.version, conflicts)
    }

    /// Ko naiđe na zaključano čeka, i otvara čim se brava pusti.
    fn locked(order: &str) -> (u32, u32, u32) {
        use lock::{Change, Db, Item};
        let (price, stock) = (1000, 5);
        let mut db = Db {
            item: Item { price, stock },
            held: None,
        };
        let change = |who| match who {
            'a' => Change::Price(900),
            _ => Change::Sold(2),
        };
        let mut forms: Vec<(char, lock::Item)> = vec![];
        let (mut waiting, mut waits) = (None, 0);
        for who in order.chars() {
            let form = forms.iter().find(|f| f.0 == who).map(|f| f.1);
            if let Some(form) = form {
                db.save(who, change(who).apply(form).unwrap()).unwrap();
                if let Some(next) = waiting.take() {
                    forms.push((next, db.open(next).unwrap()));
                }
            } else if let Ok(form) = db.open(who) {
                forms.push((who, form));
            } else if waiting.is_none() {
                waiting = Some(who);
                waits += 1;
            }
        }
        // Ko je čekao, a korak za čuvanje mu je prošao, čuva na kraju.
        if let Some(who) = db.held {
            let form = forms.iter().find(|f| f.0 == who).unwrap().1;
            db.save(who, change(who).apply(form).unwrap()).unwrap();
        }
        (db.item.price, db.item.stock, waits)
    }

    /// Primer sa stranice, i svih šest redosleda.
    #[test]
    fn every_order() {
        for order in ORDERS {
            let overlap = !["aabb", "bbaa"].contains(&order);
            let lost = match (overlap, order.ends_with('b')) {
                (false, _) => (900, 3),
                // Poslednji upis vrati staru vrednost tuđeg polja.
                (true, true) => (1000, 3),
                (true, false) => (900, 5),
            };
            assert_eq!(naive(order), lost, "{order}");
            let extra = u32::from(overlap);
            assert_eq!(versioned(order), (900, 3, 3, extra), "{order}");
            assert_eq!(locked(order), (900, 3, extra), "{order}");
        }
        let lost = ORDERS.iter().filter(|o| naive(o) != (900, 3)).count();
        assert_eq!(lost, 4);
    }

    #[test]
    fn atomic_changes_do_not_meet() {
        use atomic::{Db, Item, SoldOut};
        for price_first in [true, false] {
            let (price, stock) = (1000, 5);
            let item = Item { price, stock };
            let mut db = Db { item };
            if price_first {
                db.set_price(900);
            }
            assert_eq!(db.sell(2), Ok(()));
            db.set_price(900);
            assert_eq!((db.item.price, db.item.stock), (900, 3));
            // Uslov je u istoj naredbi, pa lager ne ode ispod nule.
            assert_eq!(db.sell(4), Err(SoldOut));
            assert_eq!(db.item.stock, 3);
        }
    }

    /// Posle sukoba se izmena računa nad novim stanjem, pa se vidi i da
    /// komada više nema.
    #[test]
    fn retry_sees_the_new_stock() {
        use version::{Change, Refused, edit, open};
        let db = row(1000, 5);
        let (a, b) = (open(&db), open(&db));
        assert_eq!(edit(&db, a, Change::Sold(3)), Ok(1));
        assert_eq!(edit(&db, b, Change::Sold(3)), Err(Refused::SoldOut));
        assert_eq!(open(&db).item.stock, 2);
    }

    /// Dve izmene istog polja: samo ponavljanje bi drugu cenu upisalo preko
    /// prve, a goli `save` prijavi sukob.
    #[test]
    fn same_field_needs_a_person() {
        use version::{Change, Conflict, edit, open, save};
        let db = row(1000, 5);
        let (a, b) = (open(&db), open(&db));
        assert_eq!(edit(&db, a, Change::Price(900)), Ok(1));
        let form = Change::Price(950).apply(b.item).unwrap();
        assert_eq!(save(&db, b.version, form), Err(Conflict));
        assert_eq!(open(&db).item.price, 900);
        assert_eq!(edit(&db, b, Change::Price(950)), Ok(2));
        assert_eq!(open(&db).item.price, 950);
    }

    /// Zašto broj, a ne poređenje vrednosti: cena ode na 900 i vrati se.
    #[test]
    fn value_may_return_but_version_does_not() {
        use version::{Change, edit, open};
        let db = row(1000, 5);
        let old = open(&db);
        for price in [900, 1000] {
            assert_eq!(edit(&db, open(&db), Change::Price(price)), Ok(1));
        }
        assert_eq!(open(&db).item, old.item);
        assert_eq!((old.version, open(&db).version), (1, 3));
    }

    /// Figura „Rešenje“: n radnika otvori odjednom, u svakom krugu prođe jedan,
    /// a ostali ponavljaju. Upisa je n(n+1)/2.
    #[test]
    fn crowd_repeats_most_of_the_work() {
        use version::{Change, open, save};
        for (n, expected) in [(2, 3), (5, 15), (10, 55)] {
            let db = row(1000, 100);
            let (mut left, mut attempts) = (n, 0);
            while left > 0 {
                let seen = vec![open(&db); left];
                let mut passed = 0;
                for old in seen {
                    let form = Change::Sold(1).apply(old.item).unwrap();
                    attempts += 1;
                    passed += usize::from(save(&db, old.version, form).is_ok());
                }
                assert_eq!(passed, 1);
                left -= passed;
            }
            assert_eq!(attempts, expected);
            assert_eq!(open(&db).item.stock, 100 - n as u32);
        }
    }

    /// Prave niti: ko dobije `TooBusy` proba opet, i nijedan komad se ne izgubi.
    #[test]
    fn threads_lose_nothing() {
        use version::{Change, Refused, edit, open};
        let db = row(1000, 400);
        std::thread::scope(|s| {
            for _ in 0..4 {
                s.spawn(|| {
                    for _ in 0..100 {
                        while edit(&db, open(&db), Change::Sold(1)) == Err(Refused::TooBusy) {}
                    }
                });
            }
        });
        let end = open(&db);
        assert_eq!((end.item.stock, end.version), (0, 401));
    }

    #[test]
    fn lock_belongs_to_one() {
        use lock::{Busy, Db, Item, NotHeld};
        let (price, stock) = (1000, 5);
        let item = Item { price, stock };
        let mut db = Db { item, held: None };
        assert_eq!(db.open('a'), Ok(item));
        assert_eq!(db.open('b'), Err(Busy('a')));
        assert_eq!(db.save('b', item), Err(NotHeld));
        assert_eq!(db.save('a', item), Ok(()));
        assert_eq!(db.open('b'), Ok(item));
    }

    /// Isto u memoriji: `fetch_sub` je jedna naredba, a `compare_exchange`
    /// upis koji prolazi samo ako je vrednost još ona pročitana.
    #[test]
    fn same_idea_in_std() {
        use std::sync::atomic::{AtomicU32, Ordering::SeqCst};
        let stock = AtomicU32::new(5);
        let seen = stock.load(SeqCst);
        assert_eq!(stock.fetch_sub(2, SeqCst), 5);
        assert_eq!(
            stock.compare_exchange(seen, seen - 1, SeqCst, SeqCst),
            Err(3)
        );
        assert_eq!(stock.compare_exchange(3, 2, SeqCst, SeqCst), Ok(3));
    }
}
