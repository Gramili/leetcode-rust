//! Transactional outbox: porudžbina ide u bazu, a poruka u red. Dva upisa u
//! oba redosleda, i poruka koja se upiše u istu bazu, pa je pošiljalac odnese.

pub mod outbox;
pub mod save_first;
pub mod send_first;

#[cfg(test)]
mod tests {
    use super::{outbox, save_first, send_first};

    const TOTALS: [u32; 3] = [1200, 800, 500];

    /// Oba redosleda za dati broj mesta pre pada: šta je u bazi, a šta u redu.
    macro_rules! naive {
        ($module:ident, $left:expr) => {{
            let mut shop = $module::Shop::default();
            shop.power.left = $left;
            for (id, total) in (1..).zip(TOTALS) {
                let result = shop.place($module::Order { id, total });
                assert_eq!(result.is_err(), $left == Some(id - 1));
            }
            let saved: Vec<u32> = shop.db.orders.iter().map(|o| o.id).collect();
            (saved, shop.queue.messages)
        }};
    }

    /// Isto za outbox: pad u naplati i pad u pošiljaocu zadaju se posebno.
    fn with_outbox(place: Option<u32>, relay: Option<u32>) -> (Vec<u32>, Vec<u32>) {
        let mut shop = outbox::Shop::default();
        shop.power.left = place;
        for (id, total) in (1..).zip(TOTALS) {
            let result = shop.place(outbox::Order { id, total });
            assert_eq!(result.is_err(), place == Some(id - 1));
            // Posle svake porudžbine obe tabele imaju iste brojeve.
            let waiting = shop.db.outbox.iter().map(|m| m.id);
            assert!(shop.db.orders.iter().map(|o| o.id).eq(waiting));
        }
        shop.power.left = relay;
        // Pošiljalac se posle pada pokreće ponovo, dok ne prođe do kraja.
        while shop.relay().is_err() {}
        assert!(shop.db.outbox.iter().all(|m| m.sent));
        let saved = shop.db.orders.iter().map(|o| o.id).collect();
        (saved, shop.queue.messages)
    }

    /// Primer sa stranice: pad kod porudžbine 2, i pošiljalac kod poruke 3.
    #[test]
    fn page_example() {
        assert_eq!(naive!(save_first, Some(1)), (vec![1, 2, 3], vec![1, 3]));
        assert_eq!(naive!(send_first, Some(1)), (vec![1, 3], vec![1, 2, 3]));
        assert_eq!(with_outbox(Some(1), Some(1)), (vec![1, 3], vec![1, 3, 3]));
    }

    #[test]
    fn without_a_crash_all_agree() {
        let all = (vec![1, 2, 3], vec![1, 2, 3]);
        assert_eq!(naive!(save_first, None), all);
        assert_eq!(naive!(send_first, None), all);
        assert_eq!(with_outbox(None, None), all);
    }

    /// Pad na svakom mestu, i u svakom paru mesta: nijedna porudžbina bez
    /// poruke, nijedna poruka bez porudžbine, i najviše jedan duplikat.
    #[test]
    fn at_least_once_for_every_crash() {
        let places = [None, Some(0), Some(1), Some(2)];
        for place in places {
            for relay in places {
                let (saved, sent) = with_outbox(place, relay);
                let mut unique = sent.clone();
                unique.dedup();
                assert_eq!(unique, saved);
                let crashed = relay.is_some_and(|n| (n as usize) < saved.len());
                assert_eq!(sent.len(), saved.len() + usize::from(crashed));
            }
        }
    }

    /// Obrnut redosled u pošiljaocu (figura u „Dublje“): prvo oznaka, pa
    /// slanje. Pad između njih izgubi poruku.
    #[test]
    fn marking_first_is_at_most_once() {
        let mut outbox = [(1, false), (2, false)];
        let mut queue = vec![];
        let mut power = outbox::Power { left: Some(0) };
        for _ in 0..2 {
            let mut run = || -> outbox::Done {
                for (id, sent) in outbox.iter_mut().filter(|m| !m.1) {
                    *sent = true;
                    power.step()?;
                    queue.push(*id);
                }
                Ok(())
            };
            let _ = run();
        }
        assert_eq!(queue, [2]);
    }
}
