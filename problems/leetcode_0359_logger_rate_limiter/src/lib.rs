//! LeetCode 359: Logger Rate Limiter.
//! https://leetcode.com/problems/logger-rate-limiter/
//!
//! Napravi `Logger` sa `should_print_message(timestamp, message)`: ista
//! poruka sme da se ispiše najviše jednom u deset sekundi, pa ispis u
//! sekundi t zabranjuje tu poruku do t + 10. Vremena ne opadaju, od 0 do
//! 10^9, poruka ima najviše 30 znakova, a poziva je najviše 10^4.
//!
//! Ovo je zadatak sa klasom: `SOLUTIONS` za svako rešenje daje funkciju
//! koja kroz strukturu pusti ceo tok poruka i vrati sve odgovore.

pub mod next_allowed;
pub mod queue_window;
pub mod scan_log;
pub mod two_maps;

/// Pusti sve poruke redom i vrati za svaku da li se ispisuje.
pub type Runner = fn(&[(i32, &str)]) -> Vec<bool>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |stream: &[(i32, &str)]| -> Vec<bool> {
            let mut logger = $module::Logger::new();
            stream
                .iter()
                .map(|&(time, text)| logger.should_print_message(time, text.to_string()))
                .collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("scan_log", runner!(scan_log)),
    ("next_allowed", runner!(next_allowed)),
    ("queue_window", runner!(queue_window)),
    ("two_maps", runner!(two_maps)),
];

#[cfg(test)]
mod tests {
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

    /// Prost oblik za poređenje: za svaku poruku se među svim ranijim
    /// pozivima, i odbijenim, traži ispis istog teksta mlađi od deset.
    fn reference(stream: &[(i32, &str)]) -> Vec<bool> {
        let mut printed: Vec<bool> = Vec::new();
        for (i, &(time, text)) in stream.iter().enumerate() {
            let recent = |&j: &usize| i64::from(stream[j].0) + 10 > i64::from(time);
            let blocked = (0..i)
                .rev()
                .take_while(recent)
                .any(|j| printed[j] && stream[j].1 == text);
            printed.push(!blocked);
        }
        printed
    }

    fn check(stream: &[(i32, &str)]) -> Vec<bool> {
        let expected = reference(stream);
        for (name, run) in SOLUTIONS {
            let got = run(stream);
            if stream.len() < 60 {
                assert_eq!(got, expected, "{name}: {stream:?}");
            } else {
                assert!(got == expected, "{name}");
            }
        }
        expected
    }

    #[test]
    fn leetcode_example() {
        let got = check(&[
            (1, "foo"),
            (2, "bar"),
            (3, "foo"),
            (8, "bar"),
            (10, "foo"),
            (11, "foo"),
        ]);
        assert_eq!(got, [true, true, false, false, false, true]);
    }

    #[test]
    fn borders() {
        // Tačno deset sekundi je dovoljno, devet nije.
        assert_eq!(
            check(&[(5, "a"), (14, "a"), (15, "a")]),
            [true, false, true]
        );
        // Odbijena poruka ne produžava zabranu.
        let every_second: Vec<(i32, &str)> = (0..31).map(|t| (t, "a")).collect();
        let printed = check(&every_second);
        let times: Vec<usize> = (0..31).filter(|&t| printed[t]).collect();
        assert_eq!(times, [0, 10, 20, 30]);
        // Ista sekunda, prazan tekst i najveće vreme.
        assert_eq!(check(&[(0, "a"), (0, "a"), (0, "")]), [true, false, true]);
        let last = 1_000_000_000;
        assert_eq!(
            check(&[(0, "a"), (last, "a"), (last, "a")]),
            [true, true, false]
        );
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
        let words = ["a", "b", "foo", "bar", "disk"];
        for round in 0..20_000 {
            let (kinds, step) = (1 + below(5), [2, 5, 12, 25][round % 4]);
            let mut time = below(12) as i32;
            let stream: Vec<(i32, &str)> = (0..below(30))
                .map(|_| {
                    time += below(step) as i32;
                    (time, words[below(kinds)])
                })
                .collect();
            check(&stream);
        }
    }

    /// Najviše što zadatak dozvoljava: 10.000 poziva i poruke od 30 znakova.
    #[test]
    fn largest() {
        let words: Vec<String> = (0..2_000).map(|i| format!("{i:030}")).collect();
        for per_second in [1, 700, 10_000] {
            let stream: Vec<(i32, &str)> = (0..10_000)
                .map(|i| (i / per_second, words[i as usize * 7 % 2_000].as_str()))
                .collect();
            check(&stream);
        }
    }

    /// Koliko bajtova drži struktura posle `calls` različitih poruka od 30
    /// znakova, po jedne u sekundi. Brojke stoje na stranici.
    #[test]
    fn memory_after_many_messages() {
        macro_rules! held {
            ($module:ident, $calls:expr) => {{
                let before = LIVE.get();
                let mut logger = $module::Logger::new();
                for time in 0..$calls {
                    assert!(logger.should_print_message(time, format!("{time:030}")));
                }
                let bytes = LIVE.get() - before;
                drop(logger);
                assert_eq!(LIVE.get(), before);
                bytes
            }};
        }
        let table = [10_000, 100_000].map(|calls| {
            [
                held!(scan_log, calls),
                held!(next_allowed, calls),
                held!(queue_window, calls),
                held!(two_maps, calls),
            ]
        });
        println!("{table:?}");
        let expected = [
            [844_288, 860_688, 1_152, 1_728],
            [7_394_304, 7_525_392, 1_152, 1_728],
        ];
        assert_eq!(table, expected);
    }
}
