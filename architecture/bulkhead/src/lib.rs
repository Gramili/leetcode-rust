//! Bulkhead: jedan spor tuđ servis zauzme sve radnike, pa stane i ono što ga
//! ne koristi. Zajednički radnici, podeljeni radnici, i ograničen broj poziva.

pub mod limit;
pub mod shared;
pub mod split;

#[cfg(test)]
mod tests {
    use super::{limit, shared, split};
    use arch_circuit_breaker::breaker::{Breaker, State};
    use std::sync::atomic::{AtomicUsize, Ordering};

    /// Najduže čekanje kataloga na radnika, koliko je cena stiglo, i koliko
    /// zahteva je prošlo bez cene.
    type Summary = (u32, usize, usize);

    /// Grupe slova, po jedna za svaku sekundu; „-“ je sekunda bez zahteva.
    fn parse(text: &str) -> Vec<(u32, bool)> {
        let groups = (0..).zip(text.split(' '));
        groups
            .flat_map(|(at, group)| group.chars().map(move |c| (at, c)))
            .filter(|(_, c)| *c != '-')
            .map(|(at, c)| (at, c == 'c'))
            .collect()
    }

    macro_rules! run {
        ($module:ident, $text:expr, $($arg:expr),+) => {{
            let requests: Vec<_> = parse($text)
                .into_iter()
                .map(|(at, price)| $module::Request {
                    at,
                    page: if price { $module::Page::Price } else { $module::Page::Catalog },
                })
                .collect();
            let replies = $module::serve(&requests, $($arg),+);
            let mut out: Summary = (0, 0, 0);
            for (request, reply) in requests.iter().zip(&replies) {
                match (request.page, reply.refused) {
                    ($module::Page::Catalog, _) => out.0 = out.0.max(reply.start - request.at),
                    ($module::Page::Price, false) => out.1 += 1,
                    ($module::Page::Price, true) => out.2 += 1,
                }
            }
            out
        }};
    }

    fn all(text: &str, courier: u32, room: usize) -> [Summary; 3] {
        [
            run!(shared, text, courier),
            run!(split, text, courier, room),
            run!(limit, text, courier, room),
        ]
    }

    const PAGE: &str = "c ck c c ck c k kk k";

    #[test]
    fn page_example() {
        assert_eq!(all(PAGE, 8, 2), [(5, 6, 0), (0, 2, 4), (0, 2, 4)]);
        // Ista gužva dok kurir odgovara za sekundu: niko ništa ne gubi.
        assert_eq!(all(PAGE, 1, 2), [(0, 6, 0); 3]);
    }

    /// Podeljeni radnici ne pomažu drugoj strani ni kad stoje prazni.
    #[test]
    fn burst_on_the_catalog() {
        let got = all("kkkk kkk c c", 2, 2);
        assert_eq!(got, [(0, 2, 0), (2, 2, 0), (0, 2, 0)]);
    }

    /// Kod zajedničkih radnika tada niko i ne čeka.
    #[test]
    fn shared_workers_absorb_a_burst_of_prices() {
        let ask: Vec<_> = parse("cccc - cccc")
            .into_iter()
            .map(|(at, _)| shared::Request {
                at,
                page: shared::Page::Price,
            })
            .collect();
        let replies = shared::serve(&ask, 2);
        assert!(ask.iter().zip(&replies).all(|(a, r)| a.at == r.start));
    }

    /// Cena izabranog: kurir je brz, radnici slobodni, a zahtevi se odbijaju.
    #[test]
    fn burst_on_prices() {
        let got = all("cccc - cccc - k", 2, 2);
        assert_eq!(got, [(0, 8, 0), (0, 4, 4), (0, 4, 4)]);
    }

    /// Tri mesta od četiri ostave katalogu samo jednog radnika.
    #[test]
    fn too_large_a_share() {
        let got = all("c c c kk kk k", 8, 3);
        assert_eq!(got, [(2, 3, 0), (2, 3, 0), (2, 3, 0)]);
    }

    /// Navala na katalog zauzme sve radnike, pa cena čeka. Pregrada čuva druge
    /// od kurira, a ne kurira od drugih; podeljeni radnici čuvaju oboje.
    #[test]
    fn limit_protects_in_one_direction_only() {
        let requests = parse("kkkkkkkkkkkk c");
        let of = |price| {
            if price {
                limit::Page::Price
            } else {
                limit::Page::Catalog
            }
        };
        let ask: Vec<_> = requests
            .iter()
            .map(|&(at, price)| limit::Request {
                at,
                page: of(price),
            })
            .collect();
        assert_eq!(limit::serve(&ask, 1, 2)[12].start, 3);
        let of = |price| {
            if price {
                split::Page::Price
            } else {
                split::Page::Catalog
            }
        };
        let ask: Vec<_> = requests
            .iter()
            .map(|&(at, price)| split::Request {
                at,
                page: of(price),
            })
            .collect();
        assert_eq!(split::serve(&ask, 1, 2)[12].start, 1);
    }

    /// Svi kratki rasporedi: kod kurira nikad više od `room`, i katalog kod
    /// ograničenja nikad ne čeka duže nego kod podeljenih radnika.
    #[test]
    fn never_more_than_room() {
        let groups = ["-", "c", "k", "cc", "ck", "ckk", "kkkk"];
        for code in 0..7usize.pow(4) {
            let pick: Vec<_> = (0..4).map(|i| groups[code / 7usize.pow(i) % 7]).collect();
            let text = pick.join(" ");
            for (courier, room) in [(1, 1), (3, 2), (8, 2), (9, 3)] {
                let got = all(&text, courier, room);
                assert!(got[2].0 <= got[1].0, "{text} {courier} {room}");
                let asks: Vec<_> = parse(&text)
                    .into_iter()
                    .map(|(at, price)| limit::Request {
                        at,
                        page: if price {
                            limit::Page::Price
                        } else {
                            limit::Page::Catalog
                        },
                    })
                    .collect();
                let replies = limit::serve(&asks, courier, room);
                let calls: Vec<_> = asks
                    .iter()
                    .zip(&replies)
                    .filter(|(ask, r)| ask.page == limit::Page::Price && !r.refused)
                    .map(|(_, r)| (r.start, r.done))
                    .collect();
                for t in 0..60 {
                    let now = calls.iter().filter(|c| c.0 <= t && t < c.1).count();
                    assert!(now <= room, "{text} {courier} {room} {t}");
                }
            }
        }
    }

    /// Figura „Rešenje“: ko na mesto čeka umesto da bude odbijen, drži radnika.
    /// Isti primer sa stranice, a katalog čeka duže nego bez ikakve pregrade.
    #[test]
    fn waiting_for_a_place_is_worse() {
        let (mut free, mut slots) = ([0u32; 4], [0u32; 2]);
        let mut longest = 0;
        for (at, price) in parse(PAGE) {
            free.sort_unstable();
            slots.sort_unstable();
            let start = at.max(free[0]);
            if price {
                slots[0] = start.max(slots[0]) + 8;
                free[0] = slots[0];
            } else {
                longest = longest.max(start - at);
                free[0] = start + 1;
            }
        }
        assert_eq!(longest, 10);
    }

    /// Mesto se vraća u `Drop`, pa ga ne izgubi ni poziv koji padne.
    #[test]
    fn place_returns_even_after_a_panic() {
        struct Place<'a>(&'a AtomicUsize);
        impl Drop for Place<'_> {
            fn drop(&mut self) {
                self.0.fetch_add(1, Ordering::Release);
            }
        }
        let left = AtomicUsize::new(1);
        let enter = || {
            let take = |n: usize| n.checked_sub(1);
            let old = left.fetch_update(Ordering::Acquire, Ordering::Relaxed, take);
            old.ok().map(|_| Place(&left))
        };
        let first = enter();
        assert!(first.is_some() && enter().is_none());
        drop(first);
        let call = std::panic::catch_unwind(|| {
            let _place = enter();
            panic!("kurir je poslao besmislicu");
        });
        assert!(call.is_err());
        assert!(enter().is_some());
    }

    fn breaker() -> Breaker {
        Breaker {
            state: State::Closed { failures: 0 },
            threshold: 2,
            cooldown: 6,
        }
    }

    /// Kurir je spor, ali odgovara pre roka. Prekidač ne vidi nijednu grešku.
    #[test]
    fn breaker_does_not_see_slowness() {
        let mut b = breaker();
        for at in 0..10 {
            assert!(b.allows(at));
            b.record(true, at + 8);
        }
        assert_eq!(b.state, State::Closed { failures: 0 });
    }

    /// Kurir ćuti, a rok je 10 sekundi: prekidač se otvara tek u 11. Dotle dva
    /// zauzeta mesta odbijaju ostale.
    #[test]
    fn together_with_a_breaker() {
        let (mut b, mut places) = (breaker(), limit::Bulkhead::new(2));
        let mut refused = 0;
        for at in 0..10 {
            assert!(b.allows(at));
            match places.try_enter(at) {
                Some(until) => *until = at + 10,
                None => refused += 1,
            }
        }
        assert_eq!(refused, 8);
        b.record(false, 10);
        assert_eq!(b.state, State::Closed { failures: 1 });
        b.record(false, 11);
        assert_eq!(b.state, State::Open { until: 17 });
        assert!(!b.allows(12));
    }

    /// Ako se odbijanje na pregradi upiše kao greška servisa, prekidač se
    /// otvori iako kurir radi.
    #[test]
    fn refusal_is_not_a_failure_of_the_service() {
        let (mut b, mut places) = (breaker(), limit::Bulkhead::new(2));
        for at in 0..4 {
            assert!(b.allows(at));
            match places.try_enter(at) {
                Some(until) => *until = at + 8,
                None => b.record(false, at),
            }
        }
        assert_eq!(b.state, State::Open { until: 9 });
    }

    /// Prekidač pita prvi, a pregrada odbije njegovu probu: ishoda nema, i niko
    /// više ne prolazi. Kad se prvo uzme mesto, proba uvek ima ishod.
    #[test]
    fn full_bulkhead_can_swallow_the_probe() {
        let full = || {
            let mut places = limit::Bulkhead::new(1);
            *places.try_enter(0).unwrap() = 20;
            let mut b = breaker();
            b.state = State::Open { until: 5 };
            (b, places)
        };
        let (mut b, mut places) = full();
        assert!(b.allows(5) && places.try_enter(5).is_none());
        assert!(!b.allows(1000));

        let (mut b, mut places) = full();
        assert!(places.try_enter(5).is_none());
        assert!(places.try_enter(20).is_some() && b.allows(20));
        b.record(true, 21);
        assert_eq!(b.state, State::Closed { failures: 0 });
    }
}
