//! LeetCode 362: Design Hit Counter.
//! https://leetcode.com/problems/design-hit-counter/
//!
//! Napravi `HitCounter`: `hit(timestamp)` beleži jedan pogodak, a
//! `get_hits(timestamp)` vraća koliko ih je bilo u poslednjih 300 sekundi,
//! dakle od timestamp - 299 do timestamp. Vremena ne opadaju, od 1 do
//! 2 · 10^9, a poziva je najviše 300. U istoj sekundi sme više pogodaka.
//!
//! Ovo je zadatak sa klasom: `SOLUTIONS` za svako rešenje daje funkciju
//! koja kroz strukturu pusti sve pozive i vrati odgovore na pitanja.

pub mod all_hits;
pub mod ring_buffer;
pub mod second_counts;

#[derive(Clone, Copy, Debug)]
pub enum Call {
    Hit(i32),
    Get(i32),
}

/// Pusti pozive redom i vrati odgovor na svako `Get`.
pub type Runner = fn(&[Call]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |calls: &[Call]| -> Vec<i32> {
            let mut counter = $module::HitCounter::new();
            let mut answers = Vec::new();
            for &call in calls {
                match call {
                    Call::Hit(time) => counter.hit(time),
                    Call::Get(time) => answers.push(counter.get_hits(time)),
                }
            }
            answers
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("all_hits", runner!(all_hits)),
    ("second_counts", runner!(second_counts)),
    ("ring_buffer", runner!(ring_buffer)),
];

#[cfg(test)]
mod tests {
    use super::Call::{Get, Hit};
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local! {
        /// Koliko bajtova trenutno drži ova nit. Testovi rade uporedo, pa
        /// svaki broji samo svoje.
        static LIVE: Cell<isize> = const { Cell::new(0) };
    }

    struct Counting;

    // SAFETY: sve radi System, a ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = LIVE.try_with(|live| live.set(live.get() + layout.size() as isize));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, block: *mut u8, layout: Layout) {
            let _ = LIVE.try_with(|live| live.set(live.get() - layout.size() as isize));
            unsafe { System.dealloc(block, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Prost oblik: za svako pitanje se prebroje svi raniji pogoci.
    fn reference(calls: &[Call]) -> Vec<i32> {
        let mut answers = Vec::new();
        for (i, call) in calls.iter().enumerate() {
            let Get(now) = *call else { continue };
            let from = i64::from(now) - 299;
            let inside = |c: &&Call| matches!(c, Hit(t) if i64::from(*t) >= from);
            answers.push(calls[..i].iter().filter(inside).count() as i32);
        }
        answers
    }

    fn check(calls: &[Call]) -> Vec<i32> {
        let expected = reference(calls);
        for (name, run) in SOLUTIONS {
            let got = run(calls);
            if calls.len() < 60 {
                assert_eq!(got, expected, "{name}: {calls:?}");
            } else {
                assert!(got == expected, "{name}");
            }
        }
        expected
    }

    #[test]
    fn leetcode_example() {
        let calls = [Hit(1), Hit(2), Hit(3), Get(4), Hit(300), Get(300), Get(301)];
        assert_eq!(check(&calls), [3, 4, 3]);
    }

    #[test]
    fn borders() {
        // Pre prvog pogotka nema ničega.
        assert_eq!(check(&[Get(1)]), [0]);
        // Star 299 sekundi se broji, star 300 ne.
        assert_eq!(check(&[Hit(1), Get(1), Get(300), Get(301)]), [1, 1, 0]);
        // Više pogodaka u istoj sekundi, i pitanje usred nje.
        let same = [Hit(7), Hit(7), Get(7), Hit(7), Get(7), Get(306), Get(307)];
        assert_eq!(check(&same), [2, 3, 3, 0]);
        // Ista vrednost t % 300 u tri različite sekunde.
        let wrap = [Hit(5), Hit(5), Hit(305), Get(305), Hit(905), Get(905)];
        assert_eq!(check(&wrap), [1, 1]);
        // Duga pauza, i najveće vreme.
        let last = 2_000_000_000;
        let pause = [Hit(1), Hit(2), Get(last), Hit(last), Hit(last), Get(last)];
        assert_eq!(check(&pause), [0, 2]);
    }

    fn random_calls(
        count: usize,
        step: usize,
        below: &mut impl FnMut(usize) -> usize,
    ) -> Vec<Call> {
        let mut time = 1 + below(400) as i32;
        (0..count)
            .map(|_| {
                time += below(step) as i32;
                if below(3) == 0 { Get(time) } else { Hit(time) }
            })
            .collect()
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for round in 0..20_000 {
            let count = below(40);
            let step = [1, 3, 40, 150, 302, 700][round % 6];
            check(&random_calls(count, step, &mut below));
        }
        // Najviše što zadatak dozvoljava, i deset puta više od toga.
        for count in [300, 3_000] {
            for step in [1, 2, 5, 100] {
                check(&random_calls(count, step, &mut below));
            }
        }
    }

    /// Bez ijednog pitanja istekle sekunde ostaju, ali ih nikad nije više od
    /// 300, pa struktura ne raste ni posle milion sekundi.
    #[test]
    fn seconds_stay_bounded_without_questions() {
        let before = LIVE.get();
        let mut counter = second_counts::HitCounter::new();
        let mut most = 0;
        for time in 1..=1_000_000 {
            counter.hit(time);
            most = most.max(LIVE.get() - before);
        }
        assert_eq!(most, 4_096);
        assert_eq!(LIVE.get() - before, 4_096);
        assert_eq!(counter.get_hits(1_000_000), 300);
    }

    /// Koliko bajtova drži struktura posle `hits` pogodaka u toku 300
    /// sekundi. Brojke stoje na stranici.
    #[test]
    fn memory_after_many_hits() {
        macro_rules! held {
            ($module:ident, $hits:expr) => {{
                let before = LIVE.get();
                let mut counter = $module::HitCounter::new();
                for i in 0..$hits {
                    counter.hit(1 + i / ($hits / 300));
                }
                assert_eq!(counter.get_hits(300), $hits);
                let bytes = LIVE.get() - before;
                drop(counter);
                assert_eq!(LIVE.get(), before);
                bytes
            }};
        }
        let table = [300, 3_000_000].map(|hits| {
            [
                held!(all_hits, hits),
                held!(second_counts, hits),
                held!(ring_buffer, hits),
            ]
        });
        println!("{table:?}");
        assert_eq!(table, [[2_048, 4_096, 2_400], [16_777_216, 4_096, 2_400]]);
    }
}
