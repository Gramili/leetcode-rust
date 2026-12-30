//! LeetCode 481: Magical String.
//! https://leetcode.com/problems/magical-string/
//!
//! Beskonačan tekst od cifara 1 i 2 počinje sa „122“, a dužine njegovih
//! grupa istih cifara, zapisane redom, daju baš taj isti tekst. Vrati broj
//! jedinica među prvih n cifara, za n od 1 do 10^5.

pub mod expand;
pub mod levels;
pub mod two_pointers;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("expand", expand::magical_string),
    ("two_pointers", two_pointers::magical_string),
    ("levels", levels::magical_string),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    /// Uzor bez pokazivača: cifra se bira tako da opis grupa ostane tačan,
    /// a svaka se dodaje posebno, uz brojač otvorene grupe.
    fn text(n: usize) -> Vec<u8> {
        let mut all = vec![1_u8, 2, 2];
        let (mut group, mut left, mut digit) = (2, 2, 1);
        while all.len() < n {
            all.push(digit);
            left -= 1;
            if left == 0 {
                group += 1;
                left = all[group];
                digit = 3 - digit;
            }
        }
        all.truncate(n);
        all
    }

    #[test]
    fn leetcode_examples() {
        check(6, 3);
        check(1, 1);
    }

    /// Ispod četiri cifre se ništa ne dopisuje.
    #[test]
    fn borders() {
        check(2, 1);
        check(3, 1);
        check(4, 2);
        check(5, 3);
        check(7, 4);
    }

    /// Definicija: dužine grupa uzora su isti taj uzor.
    #[test]
    fn model_describes_itself() {
        let all = text(200_000);
        assert_eq!(all[..19], b"1221121221221121122".map(|c| c - b'0'));
        let runs: Vec<u8> = all.chunk_by(|a, b| a == b).map(|g| g.len() as u8).collect();
        // poslednja grupa može da bude presečena
        let whole = runs.len() - 1;
        assert_eq!(runs[..whole], all[..whole]);
        assert!(
            all.chunk_by(|a, b| a == b)
                .zip([1, 2].iter().cycle())
                .all(|(g, d)| g[0] == *d)
        );
    }

    /// Za svako n redom, pa se vidi i svaka presečena poslednja grupa.
    #[test]
    fn every_small_n() {
        let mut ones = 0;
        for (i, digit) in text(1_000).into_iter().enumerate() {
            ones += i32::from(digit == 1);
            check(i as i32 + 1, ones);
        }
    }

    /// Do najvećeg dozvoljenog n: svaki 997. broj, i poslednjih dvadeset.
    #[test]
    fn up_to_the_limit() {
        let all = text(100_000);
        let mut ones = 0;
        for (i, digit) in all.into_iter().enumerate() {
            ones += i32::from(digit == 1);
            if i % 997 == 0 || i >= 99_980 {
                check(i as i32 + 1, ones);
            }
        }
        check(100_000, 49_972);
    }

    /// Razmak pisanja i čitanja nikad ne opada, pa se čita samo napisano.
    #[test]
    fn writing_stays_ahead() {
        let all = text(100_000);
        let (mut read, mut write) = (2, 3);
        let mut gap = write - read;
        while write < all.len() {
            write += usize::from(all[read]);
            read += 1;
            assert!(write - read >= gap && gap >= 1);
            gap = write - read;
        }
        // čitanje stane na oko dve trećine
        assert!((66_000..67_400).contains(&read), "{read}");
    }

    /// Koliko stepenica zaista radi: mnogo manje od 64 bita.
    #[test]
    fn few_levels_are_used() {
        let (mut twos, mut more, mut written, mut touched) = (u64::MAX, u64::MAX, 3, 0);
        while written < 100_000 {
            let empty = (more - 1) & !more;
            touched |= empty | (more & more.wrapping_neg());
            twos ^= empty;
            more &= more - 1;
            more |= (twos >> 1) & empty;
            written += 1 + (twos & 1);
        }
        assert_eq!(touched.count_ones(), 26);
    }
}
