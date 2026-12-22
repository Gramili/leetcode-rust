//! Pipes and filters: slike se čitaju, smanjuju i čuvaju. Sve u jednoj niti,
//! tri niti sa cevima bez granice, i tri niti sa ograničenim cevima.
//!
//! Kraj cevi koji prima ima samo jednog vlasnika:
//!
//! ```compile_fail,E0599
//! let (_to, from) = std::sync::mpsc::sync_channel::<u32>(2);
//! let second = from.clone();
//! ```

pub mod bounded;
pub mod single;
pub mod unbounded;

#[cfg(test)]
mod tests {
    use super::{bounded, single, unbounded};
    use std::sync::atomic::{AtomicU32, Ordering::SeqCst};
    use std::sync::mpsc::{TrySendError, channel, sync_channel};

    /// Vreme sa stranice, bez sata: kraj, i najviše slika koje čekaju u cevi.
    /// `cost(korak, slika)` je trajanje, a `room` broj mesta (`None`: bez granice).
    fn schedule(n: usize, cost: impl Fn(usize, usize) -> u32, room: Option<usize>) -> (u32, usize) {
        let (mut taken, mut sent) = (vec![[0; 3]; n], vec![[0; 3]; n]);
        for i in 0..n {
            for j in 0..3 {
                let arrived = if j == 0 { 0 } else { sent[i][j - 1] };
                let free = if i == 0 { 0 } else { sent[i - 1][j] };
                taken[i][j] = arrived.max(free);
                let done = taken[i][j] + cost(j, i);
                // Mesto se oslobodi kad sledeći korak uzme sliku od pre `room`.
                let place = match room {
                    Some(room) if j < 2 && i >= room => taken[i - room][j + 1],
                    _ => 0,
                };
                sent[i][j] = done.max(place);
            }
        }
        let end = sent[n - 1][2];
        let waiting = |t: u32, j: usize| {
            (0..n)
                .filter(|&i| sent[i][j - 1] <= t && t < taken[i][j])
                .count()
        };
        let most = (0..end)
            .map(|t| waiting(t, 1).max(waiting(t, 2)))
            .max()
            .unwrap_or(0);
        (end, most)
    }

    #[test]
    fn page_example() {
        let cost = |j: usize, _| [1, 3, 1][j];
        assert_eq!(schedule(12, cost, None), (38, 8));
        assert_eq!(schedule(12, cost, Some(2)), (38, 2));
        assert_eq!(schedule(1000, cost, None).1, 666);
        assert_eq!(schedule(1000, cost, Some(2)).1, 2);
        // U jednoj niti se trajanja sabiraju.
        assert_eq!(12 * (1 + 3 + 1), 60);
    }

    /// Kad svaka slika traje isto, granica ne pomera kraj ni za sekundu.
    #[test]
    fn bound_costs_nothing_with_steady_times() {
        for code in 0..64 {
            let d = [code % 4 + 1, code / 4 % 4 + 1, code / 16 + 1];
            for n in 1..=12 {
                let free = schedule(n, |j, _| d[j], None);
                let slowest = d[0].max(d[1]).max(d[2]);
                let expected = d[0] + d[1] + d[2] + (n as u32 - 1) * slowest;
                assert_eq!(free.0, expected);
                for room in 1..=4 {
                    let tight = schedule(n, |j, _| d[j], Some(room));
                    assert_eq!(tight.0, free.0);
                    assert!(tight.1 <= room);
                }
            }
        }
    }

    /// Kad se trajanja menjaju, premala cev ume da uspori ceo posao.
    #[test]
    fn small_bound_can_cost_time() {
        let read = [1, 1, 1, 1, 1, 10];
        let shrink = [10, 1, 1, 1, 1, 1];
        let cost = |j: usize, i: usize| [read[i], shrink[i], 1][j];
        assert_eq!(schedule(6, cost, None).0, 17);
        assert_eq!(schedule(6, cost, Some(1)).0, 25);
        assert_eq!(schedule(6, cost, Some(4)).0, 17);
    }

    /// Prave niti: sve tri verzije daju isti izlaz, istim redom.
    #[test]
    fn same_output_and_order() {
        let files: Vec<u32> = (0..500).collect();
        let (read, shrink, save) = (|f| f * 10, |s| s / 2, |t| t + 1);
        let expected = single::run(files.clone(), read, shrink, save);
        assert_eq!(expected[..3], [1, 6, 11]);
        let free = unbounded::run(files.clone(), read, shrink, save);
        assert_eq!(free, expected);
        for room in [0, 1, 2, 16] {
            let out = bounded::run(files.clone(), room, read, shrink, save);
            assert_eq!(out, expected);
        }
    }

    /// Prave niti: u memoriji nikad nije više od 2 · `room` + 3 slike.
    #[test]
    fn bounded_memory() {
        for room in [0, 1, 4] {
            let (now, most) = (AtomicU32::new(0), AtomicU32::new(0));
            let read = |f| {
                most.fetch_max(now.fetch_add(1, SeqCst) + 1, SeqCst);
                f
            };
            let save = |t| {
                std::thread::yield_now();
                now.fetch_sub(1, SeqCst);
                t
            };
            bounded::run((0..2000).collect(), room, read, |s: u32| s, save);
            assert!(most.into_inner() <= 2 * room as u32 + 3);
        }
    }

    /// Smanjivanje stoji dok se ne pročita i poslednja slika. Bez granice to
    /// prođe, dakle svih 1000 je u jednom trenutku bilo u memoriji.
    #[test]
    fn unbounded_holds_everything() {
        let (all_read, wait) = channel();
        let read = move |f: u32| {
            if f == 999 {
                all_read.send(()).unwrap();
            }
            f
        };
        let shrink = move |s: u32| {
            if s == 0 {
                wait.recv().unwrap();
            }
            s
        };
        let out = unbounded::run((0..1000).collect(), read, shrink, |t| t);
        assert_eq!(out.len(), 1000);
    }

    /// Korak u sredini padne: ostali se ne zaglave, i greška stigne do kraja.
    #[test]
    fn broken_step_stops_everyone() {
        let shrink = |s: u32| if s == 5 { panic!("loša slika") } else { s };
        let work = move || {
            bounded::run((0..100).collect(), 2, |f| f, shrink, |t| t);
        };
        assert!(std::panic::catch_unwind(work).is_err());
    }

    /// Izvor koji ne sme da čeka: puna cev mu vrati sliku, i on bira.
    #[test]
    fn try_send_gives_the_item_back() {
        let (to, from) = sync_channel(2);
        assert!(to.try_send(1).is_ok() && to.try_send(2).is_ok());
        assert_eq!(to.try_send(3), Err(TrySendError::Full(3)));
        assert_eq!(from.recv(), Ok(1));
        assert!(to.try_send(4).is_ok());
    }
}
