//! Dead letter queue: poruka koja nikad ne može da se obradi. Čitalac koji na
//! njoj stoji, čitalac koji je vrti ukrug, i čitalac koji je posle tri pokušaja
//! odloži sa razlogom, pa je kasnije pusti ponovo.

pub mod dead_letter;
pub mod requeue;
pub mod stop_at_error;

#[cfg(test)]
mod tests {
    use super::dead_letter::{self, Dead, MAX_ATTEMPTS, Reason, digits, with_currency};
    use super::{requeue, stop_at_error};
    use std::collections::HashMap;

    /// Koliko pokušaja gleda i stranica kod prva dva rešenja.
    const TURNS: u32 = 8;
    const PAGE: [&str; 4] = ["1200", "800 din", "500", "300"];

    fn ids(paid: &[(u32, u32)]) -> Vec<u32> {
        paid.iter().map(|p| p.0).collect()
    }

    /// Prva dva čitaoca, posle zadatog broja pokušaja: (upisane, u redu).
    macro_rules! naive {
        ($module:ident, $bodies:expr, $down:expr) => {{
            let mut worker = $module::Worker::default();
            worker.db.down = HashMap::from($down);
            for (id, body) in (1..).zip($bodies) {
                let body = body.to_string();
                worker.queue.push_back($module::Message { id, body });
            }
            for _ in 0..TURNS {
                worker.step();
            }
            let waiting: Vec<u32> = worker.queue.iter().map(|m| m.id).collect();
            (ids(&worker.db.paid), waiting)
        }};
    }

    fn worker(bodies: &[&str], down: &[(u32, u32)]) -> dead_letter::Worker {
        let message = |(id, body): (u32, &&str)| dead_letter::Message {
            id,
            body: body.to_string(),
            failed: 0,
        };
        dead_letter::Worker {
            queue: (1..).zip(bodies).map(message).collect(),
            dead: vec![],
            db: dead_letter::Db {
                paid: vec![],
                down: down.iter().copied().collect(),
            },
            read: digits,
        }
    }

    /// Radi dok u redu ima nečega, i vraća broj pokušaja.
    fn drain(worker: &mut dead_letter::Worker) -> usize {
        let mut turns = 0;
        while worker.step() {
            turns += 1;
        }
        turns
    }

    fn set_aside(worker: &dead_letter::Worker) -> Vec<(u32, Reason)> {
        let pair = |d: &Dead| (d.message.id, d.reason);
        worker.dead.iter().map(pair).collect()
    }

    /// Poruka 2 ima valutu koju čitač ne zna; kod poruke 3 baza jednom ne radi.
    #[test]
    fn page_example() {
        assert_eq!(
            naive!(stop_at_error, PAGE, [(3, 1)]),
            (vec![1], vec![2, 3, 4])
        );
        assert_eq!(naive!(requeue, PAGE, [(3, 1)]), (vec![1, 4, 3], vec![2]));

        let mut w = worker(&PAGE, &[(3, 1)]);
        assert_eq!(drain(&mut w), 7);
        assert_eq!(ids(&w.db.paid), [1, 3, 4]);
        assert_eq!(set_aside(&w), [(2, Reason::Unreadable)]);
        assert_eq!(w.dead[0].message.body, "800 din");

        w.read = with_currency;
        w.replay();
        drain(&mut w);
        assert_eq!(w.db.paid, [(1, 1200), (3, 500), (4, 300), (2, 800)]);
        assert!(w.dead.is_empty());
    }

    #[test]
    fn without_failures_all_agree() {
        let good = ["10", "20", "30"];
        let all = (vec![1, 2, 3], vec![]);
        assert_eq!(naive!(stop_at_error, good, []), all);
        assert_eq!(naive!(requeue, good, []), all);
        let mut w = worker(&good, &[]);
        assert_eq!(drain(&mut w), 3);
        assert_eq!(ids(&w.db.paid), all.0);
    }

    /// Red se uvek isprazni, najviše tri pokušaja po poruci, i svaka poruka
    /// je tačno na jednom mestu.
    #[test]
    fn always_ends_and_loses_nothing() {
        for mask in 0u32..32 {
            for down in 0..6 {
                let body = |i: u32| if mask >> i & 1 == 1 { "???" } else { "7" };
                let bodies: Vec<&str> = (0..5).map(body).collect();
                let mut w = worker(&bodies, &[(2, down)]);
                assert!(drain(&mut w) <= 5 * MAX_ATTEMPTS as usize);
                let mut all = ids(&w.db.paid);
                all.extend(w.dead.iter().map(|d| d.message.id));
                all.sort();
                assert_eq!(all, [1, 2, 3, 4, 5]);
            }
        }
    }

    /// Ponovno puštanje bez popravke: poruka se posle tri pokušaja vrati.
    #[test]
    fn replay_without_a_fix_comes_back() {
        let mut w = worker(&["???", "5"], &[]);
        drain(&mut w);
        w.read = with_currency;
        w.replay();
        assert_eq!(drain(&mut w), MAX_ATTEMPTS as usize);
        assert_eq!(set_aside(&w), [(1, Reason::Unreadable)]);
    }

    /// Baza dugo ne radi: u odložene odu i sve ispravne poruke.
    #[test]
    fn long_outage_sets_aside_healthy_messages() {
        let mut w = worker(&["10", "20", "30"], &[(1, 3), (2, 3), (3, 3)]);
        drain(&mut w);
        assert!(w.db.paid.is_empty());
        assert!(set_aside(&w).iter().all(|d| d.1 == Reason::DbDown));
        assert_eq!(w.dead.len(), 3);
        w.replay();
        drain(&mut w);
        assert_eq!(ids(&w.db.paid), [1, 2, 3]);
    }

    /// Figura u „Dublje“: cena A=100 je odložena, A=120 prođe, pa ponovno
    /// puštanje vrati staru cenu. Broj izmene to sprečava, a tako i odlaganje
    /// svih kasnijih poruka za isti artikal.
    #[test]
    fn replay_can_bring_back_an_old_price() {
        // Redosled obrade kad je prva poruka odložena pa vraćena na kraj.
        let late = [("A", 120, 2), ("B", 50, 1), ("A", 100, 1)];

        let mut plain = HashMap::new();
        for (item, price, _) in late {
            plain.insert(item, price);
        }
        assert_eq!(plain["A"], 100);

        let mut numbered: HashMap<&str, (u32, u32)> = HashMap::new();
        for (item, price, change) in late {
            let old = numbered.entry(item).or_default();
            if change > old.1 {
                *old = (price, change);
            }
        }
        assert_eq!(numbered["A"].0, 120);

        let mut together = HashMap::new();
        for (item, price) in [("B", 50), ("A", 100), ("A", 120)] {
            together.insert(item, price);
        }
        assert_eq!((together["A"], together["B"]), (120, 50));
    }
}
