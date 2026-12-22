//! Proxy (GoF, Structural): spor mesečni izveštaj iz baze, koji čitaju
//! pregled i izvoz. Isti primer sa kešom kod svakog čitaoca, sa proxy
//! omotačem i sa kešom oko funkcije.

pub mod manual;
pub mod memo;
pub mod proxy;

#[cfg(test)]
mod tests {
    use super::proxy::{CachedReports, Reports};
    use super::{manual, memo, proxy};
    use std::cell::RefCell;

    #[derive(Clone, Copy)]
    enum Event {
        Dashboard(u32),
        Export(u32),
        Sale(u32, u32),
    }
    use Event::{Dashboard, Export, Sale};

    /// Početne prodaje sa stranice: mesec m ima 100 · m.
    const START: [(u32, u32); 5] = [(1, 100), (2, 200), (3, 300), (4, 400), (5, 500)];

    /// Pročitani zbirovi i broj upita.
    type Seen = (Vec<u32>, u32);

    fn by_hand(events: &[Event]) -> Seen {
        let mut office = manual::Office::default();
        for (month, amount) in START {
            office.db.add(month, amount);
        }
        let mut seen = Vec::new();
        for &event in events {
            match event {
                Dashboard(m) => seen.push(office.dashboard(m)),
                Export(m) => seen.push(office.export(m)),
                Sale(m, amount) => office.sale(m, amount),
            }
        }
        (seen, office.db.queries())
    }

    fn through(reports: &mut dyn Reports, events: &[Event]) -> Vec<u32> {
        for (month, amount) in START {
            reports.add(month, amount);
        }
        let mut seen = Vec::new();
        for &event in events {
            match event {
                Dashboard(m) | Export(m) => seen.push(reports.total(m)),
                Sale(m, amount) => reports.add(m, amount),
            }
        }
        seen
    }

    fn by_proxy(events: &[Event]) -> Seen {
        let mut cached = CachedReports::new(proxy::Database::default());
        let seen = through(&mut cached, events);
        (seen, cached.inner().queries())
    }

    fn by_memo(events: &[Event]) -> Seen {
        let db = RefCell::new(manual::Database::default());
        for (month, amount) in START {
            db.borrow_mut().add(month, amount);
        }
        let mut reports = memo::Memo::new(|month| db.borrow_mut().total(month));
        let mut seen = Vec::new();
        for &event in events {
            match event {
                Dashboard(m) | Export(m) => seen.push(reports.get(m)),
                Sale(m, amount) => {
                    db.borrow_mut().add(m, amount);
                    reports.forget(m);
                }
            }
        }
        let queries = db.borrow().queries();
        (seen, queries)
    }

    /// Primer sa stranice: izvoz na kraju vidi stari zbir.
    #[test]
    fn page_example() {
        let events = [
            Dashboard(3),
            Export(3),
            Dashboard(3),
            Sale(3, 50),
            Dashboard(3),
            Export(3),
        ];
        assert_eq!(by_hand(&events), (vec![300, 300, 300, 350, 300], 3));
        assert_eq!(by_proxy(&events), (vec![300, 300, 300, 350, 350], 2));
        assert_eq!(by_memo(&events), (vec![300, 300, 300, 350, 350], 2));
        let mut bare = proxy::Database::default();
        assert_eq!(through(&mut bare, &events), [300, 300, 300, 350, 350]);
        assert_eq!(bare.queries(), 5);
    }

    /// Na svim nizovima od pet događaja proxy odgovara isto kao baza.
    #[test]
    fn proxy_never_lies() {
        let kinds = [
            Dashboard(1),
            Export(1),
            Sale(1, 7),
            Dashboard(2),
            Sale(2, 3),
        ];
        let mut wrong_by_hand = 0;
        for code in 0..5_usize.pow(5) {
            let mut rest = code;
            let events: Vec<Event> = (0..5)
                .map(|_| {
                    let event = kinds[rest % 5];
                    rest /= 5;
                    event
                })
                .collect();
            let mut bare = proxy::Database::default();
            let truth = through(&mut bare, &events);
            let cached = by_proxy(&events);
            assert_eq!(cached.0, truth);
            assert!(cached.1 <= bare.queries());
            assert_eq!(by_memo(&events), cached);
            wrong_by_hand += u32::from(by_hand(&events).0 != truth);
        }
        assert!(wrong_by_hand > 0);
    }

    /// Klijent radi i sa bazom i sa proxy-jem, i sa proxy-jem oko njega.
    #[test]
    fn client_does_not_notice() {
        let mut db = proxy::Database::default();
        db.add(3, 300);
        assert_eq!(proxy::dashboard(&mut db, 3), "mesec 3: 300");
        let mut twice = CachedReports::new(CachedReports::new(db));
        assert_eq!(proxy::dashboard(&mut twice, 3), "mesec 3: 300");
        assert_eq!(proxy::export(&mut twice, 3), "3;300");
        assert_eq!(twice.inner().inner().queries(), 2);
    }

    /// Zamka: keš oko funkcije bez poziva `forget` vraća staro.
    #[test]
    fn memo_without_forget_is_stale() {
        let total = RefCell::new(300);
        let mut reports = memo::Memo::new(|_| *total.borrow());
        assert_eq!(reports.get(3), 300);
        *total.borrow_mut() = 350;
        assert_eq!(reports.get(3), 300);
        reports.forget(3);
        assert_eq!(reports.get(3), 350);
    }

    /// `LazyLock` odlaže pravljenje do prvog korišćenja.
    #[test]
    fn lazy_lock_is_a_virtual_proxy() {
        use std::sync::LazyLock;
        use std::sync::atomic::{AtomicU32, Ordering};
        static MADE: AtomicU32 = AtomicU32::new(0);
        static TABLE: LazyLock<Vec<u32>> = LazyLock::new(|| {
            MADE.fetch_add(1, Ordering::Relaxed);
            vec![1, 2, 3]
        });
        assert_eq!(MADE.load(Ordering::Relaxed), 0);
        assert_eq!(TABLE.len() + TABLE.len(), 6);
        assert_eq!(MADE.load(Ordering::Relaxed), 1);
    }
}
