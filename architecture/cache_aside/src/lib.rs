//! Cache-aside: cena stoji u bazi i u kešu, a izmena mora da stigne na oba
//! mesta. Upis u oba, brisanje ključa uz rok, i jedno čitanje baze za sve koji
//! naiđu kad popularan ključ istekne.

pub mod delete_key;
pub mod single_flight;
pub mod write_both;

#[cfg(test)]
mod tests {
    use super::{delete_key, single_flight, write_both};
    use std::sync::Barrier;
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::sync::mpsc;

    const ID: u32 = 7;
    const OLD: u32 = 1000;
    const A: u32 = 900;
    const B: u32 = 800;

    /// Pušta korake kupca (`k`) i dve izmene (`a`, `b`) zadatim redom. Kupac
    /// ima tri koraka, a izmena dva; `$drop` je drugi korak izmene.
    macro_rules! play {
        ($shop:ident, $order:expr, $drop:expr) => {{
            $shop.save(ID, OLD);
            let (mut customer, mut held, mut done) = (0, None, [false; 2]);
            for step in $order.chars() {
                if step == 'k' {
                    customer += 1;
                    match customer {
                        1 => held = $shop.look(ID).map(|_| 0),
                        2 if held.is_none() => held = $shop.load(ID),
                        3 if held != Some(0) => $shop.keep(ID, held.unwrap()),
                        _ => {}
                    }
                    continue;
                }
                let (who, price) = if step == 'a' { (0, A) } else { (1, B) };
                if done[who] {
                    $drop(&mut $shop, price);
                } else {
                    $shop.save(ID, price);
                    done[who] = true;
                }
            }
        }};
    }

    /// Šta sledeći kupac vidi, i šta je u bazi.
    fn both(order: &str) -> (u32, u32) {
        let mut shop = write_both::Shop::default();
        play!(shop, order, |s: &mut write_both::Shop, p| s.publish(ID, p));
        (shop.price(ID).unwrap(), shop.db[&ID])
    }

    /// Isto, i šta vidi kupac kad rok prođe.
    fn deleted(order: &str) -> (u32, u32, u32) {
        let mut shop = delete_key::Shop::default();
        play!(shop, order, |s: &mut delete_key::Shop, _| s.forget(ID));
        let next = shop.price(ID).unwrap();
        shop.now += delete_key::TTL;
        (next, shop.db[&ID], shop.price(ID).unwrap())
    }

    /// Svih 210 redosleda od tri `k`, dva `a` i dva `b`.
    fn orders() -> Vec<String> {
        fn go(left: [u8; 3], text: &mut String, out: &mut Vec<String>) {
            if left == [0; 3] {
                out.push(text.clone());
            }
            for (i, letter) in ['k', 'a', 'b'].into_iter().enumerate() {
                if left[i] > 0 {
                    let mut rest = left;
                    rest[i] -= 1;
                    text.push(letter);
                    go(rest, text, out);
                    text.pop();
                }
            }
        }
        let mut out = vec![];
        go([3, 2, 2], &mut String::new(), &mut out);
        out
    }

    /// Primeri sa stranice.
    #[test]
    fn page_examples() {
        assert_eq!(both("kkabbak"), (1000, 800));
        assert_eq!(deleted("kkabbak"), (1000, 800, 800));
        // Samo dve izmene: upis u oba greši, brisanje ne.
        assert_eq!(both("abbakkk"), (900, 800));
        assert_eq!(deleted("abbakkk"), (800, 800, 800));
        // Bez preplitanja su oba tačna.
        assert_eq!(both("kkkaabb"), (800, 800));
        assert_eq!(deleted("kkkaabb"), (800, 800, 800));
    }

    /// Brojevi iz poređenja: u koliko od svih redosleda ostane stara cena.
    #[test]
    fn stale_orders_counted() {
        let all = orders();
        assert_eq!(all.len(), 210);
        let wrong_both = all.iter().filter(|o| both(o).0 != both(o).1).count();
        let wrong = |o: &&String| deleted(o).0 != deleted(o).1;
        let wrong_deleted = all.iter().filter(wrong).count();
        assert_eq!((wrong_both, wrong_deleted), (68, 24));
        // Posle roka je tačno u svakom redosledu.
        assert!(all.iter().all(|o| deleted(o).1 == deleted(o).2));
        // Kod brisanja greši samo kupac koji je bazu pročitao pre poslednje
        // izmene, a u keš upisao posle poslednjeg brisanja.
        for order in all.iter().filter(wrong) {
            assert!(order.ends_with('k'));
        }
    }

    /// Obrnut redosled u izmeni: prvo brisanje, pa baza. Dovoljno je da ceo
    /// kupac prođe između, bez ikakvog preplitanja unutar njega.
    #[test]
    fn deleting_first_is_worse() {
        let mut shop = delete_key::Shop::default();
        shop.save(ID, OLD);
        shop.forget(ID);
        assert_eq!(shop.price(ID), Some(OLD));
        shop.save(ID, A);
        assert_eq!(shop.price(ID), Some(OLD));
    }

    #[test]
    fn unknown_item_is_not_cached() {
        let mut shop = delete_key::Shop::default();
        assert_eq!(shop.price(99), None);
        assert!(shop.cache.is_empty());
        assert_eq!(write_both::Shop::default().price(99), None);
    }

    #[test]
    fn a_hit_does_not_extend_the_deadline() {
        let mut shop = delete_key::Shop::default();
        shop.change(ID, OLD);
        shop.price(ID);
        shop.db.insert(ID, A);
        shop.now = delete_key::TTL - 1;
        assert_eq!(shop.price(ID), Some(OLD));
        shop.now += 1;
        assert_eq!(shop.price(ID), Some(A));
    }

    /// Prave niti, sve odjednom na praznom ključu: baza se čita jednom.
    #[test]
    fn one_load_for_a_crowd() {
        for crowd in 2..=8 {
            let cache = single_flight::Cache::default();
            let (reads, start) = (AtomicU32::new(0), Barrier::new(crowd));
            std::thread::scope(|s| {
                for _ in 0..crowd {
                    s.spawn(|| {
                        start.wait();
                        let price = cache.price(ID, 0, || {
                            reads.fetch_add(1, Ordering::Relaxed);
                            OLD
                        });
                        assert_eq!(price, OLD);
                    });
                }
            });
            assert_eq!(reads.load(Ordering::Relaxed), 1);
            // Posle roka čita se opet, jednom.
            assert_eq!(cache.price(ID, single_flight::TTL, || A), A);
            assert_eq!(cache.price(ID, single_flight::TTL, || B), A);
        }
    }

    /// Bez dogovora: svi pogledaju keš pre nego što iko upiše.
    #[test]
    fn without_a_slot_everyone_loads() {
        let mut shop = delete_key::Shop::default();
        shop.save(ID, OLD);
        let misses = (0..5).filter(|_| shop.look(ID).is_none()).count();
        assert_eq!(misses, 5);
        (0..5).for_each(|_| shop.keep(ID, OLD));
        assert_eq!(shop.look(ID), Some(OLD));
    }

    /// Figura „Rešenje“: ključ se obriše dok kupac drži staru cenu. Upisuje je
    /// u izbačeno mesto, pa sledeći kupac čita bazu.
    #[test]
    fn late_price_lands_in_an_orphan() {
        let cache = single_flight::Cache::default();
        let (loaded, wait_loaded) = mpsc::channel();
        let (changed, wait_changed) = mpsc::channel();
        std::thread::scope(|s| {
            let slow = s.spawn(|| {
                cache.price(ID, 0, move || {
                    loaded.send(()).unwrap();
                    wait_changed.recv().unwrap();
                    OLD
                })
            });
            wait_loaded.recv().unwrap();
            cache.forget(ID);
            changed.send(()).unwrap();
            assert_eq!(slow.join().unwrap(), OLD);
        });
        assert_eq!(cache.price(ID, 0, || A), A);
    }

    /// Dok se jedan artikal čeka, drugi se čita bez zastoja.
    #[test]
    fn other_items_do_not_wait() {
        let cache = single_flight::Cache::default();
        let outer = cache.price(ID, 0, || cache.price(8, 0, || B) + 1);
        assert_eq!(outer, B + 1);
    }

    /// Panika u čitanju ne kvari mesto: sledeći kupac proba ponovo.
    #[test]
    fn a_failed_load_can_be_repeated() {
        let cache = single_flight::Cache::default();
        let load = || cache.price(ID, 0, || panic!("baza ne radi"));
        let bad = std::panic::catch_unwind(std::panic::AssertUnwindSafe(load));
        assert!(bad.is_err());
        assert_eq!(cache.price(ID, 0, || A), A);
    }
}
