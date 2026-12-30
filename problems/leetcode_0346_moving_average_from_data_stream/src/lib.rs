//! LeetCode 346: Moving Average from Data Stream.
//! https://leetcode.com/problems/moving-average-from-data-stream/
//!
//! Napravi `MovingAverage(size)` sa `next(val)`, koji primi sledeći broj
//! iz toka i vrati prosek poslednjih `size` brojeva, ili svih dok ih je
//! manje. Širina je od 1 do 1000, brojevi od -10^5 do 10^5, a poziva
//! najviše 10^4.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `MovingAverage`,
//! a `SOLUTIONS` za svaku daje funkciju koja kroz nju pusti ceo tok.

pub mod prefix_sums;
pub mod queue;
pub mod ring_buffer;
pub mod sum_again;

/// Napravi strukturu zadate širine, pusti sve brojeve i vrati sve proseke.
pub type Runner = fn(i32, &[i32]) -> Vec<f64>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |size: i32, stream: &[i32]| -> Vec<f64> {
            let mut average = $module::MovingAverage::new(size);
            stream.iter().map(|&val| average.next(val)).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("sum_again", runner!(sum_again)),
    ("prefix_sums", runner!(prefix_sums)),
    ("queue", runner!(queue)),
    ("ring_buffer", runner!(ring_buffer)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Zbir je ceo broj i tačan, a deljenje se zaokruži samo jednom. Zato
    /// svi moraju da daju isti f64, do poslednjeg bita.
    fn check(size: i32, stream: &[i32]) {
        let expected: Vec<f64> = (0..stream.len())
            .map(|i| {
                let from = (i + 1).saturating_sub(size as usize);
                let window = &stream[from..=i];
                let sum: i128 = window.iter().map(|&x| i128::from(x)).sum();
                sum as f64 / window.len() as f64
            })
            .collect();
        for (name, run) in SOLUTIONS {
            assert_eq!(run(size, stream), expected, "{name}: širina {size}");
        }
    }

    #[test]
    fn leetcode_example() {
        // ["MovingAverage","next","next","next","next"], [[3],[1],[10],[3],[5]]
        for (name, run) in SOLUTIONS {
            let got = run(3, &[1, 10, 3, 5]);
            assert_eq!(got, [1.0, 5.5, 14.0 / 3.0, 6.0], "{name}");
        }
    }

    #[test]
    fn borders() {
        check(1, &[7, -7, 0, 5]);
        check(1000, &[1, 2, 3]);
        check(3, &[]);
        check(2, &[0, 0, 0, 0]);
        check(3, &[-1, 1, 0, -1, 1, 0]);
        // Nula u prozoru je broj kao i svaki drugi, i ulazi u broj članova.
        for (name, run) in SOLUTIONS {
            assert_eq!(run(4, &[0, 6]), [0.0, 3.0], "{name}");
        }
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
        for _ in 0..5_000 {
            let size = 1 + below(8) as i32;
            let n = below(30);
            let stream: Vec<i32> = (0..n).map(|_| below(200_001) as i32 - 100_000).collect();
            check(size, &stream);
        }
    }

    /// Najviše što zadatak dozvoljava, i sa najvećim zbirom.
    #[test]
    fn largest() {
        check(1000, &[100_000; 10_000]);
        check(1000, &[-100_000; 10_000]);
        let waves: Vec<i32> = (0..10_000)
            .map(|i| (i * 7_919) % 200_001 - 100_000)
            .collect();
        for size in [1, 2, 3, 999, 1000] {
            check(size, &waves);
        }
    }

    /// Zašto se ne pamti prosek nego zbir: prosek koji se popravlja u
    /// svakom koraku zaokružuje se svaki put, i greška ostaje u njemu.
    #[test]
    fn a_running_average_drifts() {
        let k = 7;
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let stream: Vec<i32> = (0..10_000)
            .map(|_| {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                ((state >> 20) % 200_001) as i32 - 100_000
            })
            .collect();
        let exact = ring_buffer_run(k, &stream);
        let mut average = exact[k - 1];
        let mut wrong = 0;
        for i in k..stream.len() {
            average += f64::from(stream[i] - stream[i - k]) / k as f64;
            if average != exact[i] {
                wrong += 1;
            }
            // Greška je mala, ali se sama od sebe ne ispravlja.
            assert!((average - exact[i]).abs() < 1e-6);
        }
        println!(
            "pogrešnih {wrong} od {}, na kraju {:e}",
            stream.len() - k,
            average - exact[9_999]
        );
        assert!(wrong > 9_900, "{wrong}");
    }

    fn ring_buffer_run(k: usize, stream: &[i32]) -> Vec<f64> {
        SOLUTIONS[3].1(k as i32, stream)
    }
}
