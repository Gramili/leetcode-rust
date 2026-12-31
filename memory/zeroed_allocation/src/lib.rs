//! Zeroed allocation: ko upisuje nule u `vec![0; n]`, i kada.
//!
//! `first_write` čita `/proc/thread-self/stat`, pa radi samo na Linux-u.

pub mod by_hand;
pub mod by_macro;
pub mod first_write;
pub mod reused;

#[cfg(test)]
mod tests {
    use super::*;
    use by_macro::{Points, ZEROED};
    use std::hint::black_box;
    use std::num::{NonZeroU32, Wrapping};
    use std::process::Command;
    use std::sync::atomic::AtomicU32;

    /// Pušta posao u novom procesu. U istom bi alokator smeo da izda
    /// blok koji je već korišćen, pa se čekanja ne bi ponovila.
    fn fresh(work: &str, n: usize) -> String {
        let out = Command::new(std::env::current_exe().unwrap())
            .args(["--exact", "tests::child", "--nocapture"])
            .env("ZEROED_RUN", format!("{work} {n}"))
            .output()
            .unwrap();
        let text = String::from_utf8(out.stdout).unwrap();
        let line = text.lines().find_map(|l| l.split_once("rezultat: "));
        line.unwrap().1.to_string()
    }

    /// Radi samo kad ga pozove `fresh`.
    #[test]
    fn child() {
        let Ok(asked) = std::env::var("ZEROED_RUN") else {
            return;
        };
        let (work, n) = asked.split_once(' ').unwrap();
        let n = n.parse().unwrap();
        let result = match work {
            "first_write" => first_write::run(n),
            "skip" => {
                let table = vec![0u32; 65 * 1024];
                table.as_ptr().align_offset(4096).to_string()
            }
            // Isti program dvaput, a između njih pun i vraćen blok.
            _ => {
                let first = first_write::run(n);
                drop(black_box(vec![7u32; 65 * 1024]));
                format!("{first}, {}", first_write::run(n))
            }
        };
        println!("rezultat: {result}");
    }

    #[test]
    fn page_example() {
        assert_eq!(by_hand::run(3), 11);
        assert_eq!(by_macro::run(3), "2 od 4");
        assert_eq!(reused::run(3), "0 3 0");
        assert_eq!(fresh("first_write", 3), "3 0");
    }

    #[test]
    fn every_input_on_the_page() {
        for n in 1..=4 {
            assert_eq!(by_hand::run(n), 8 + n);
            let zeroed = if n == 4 { "1 od 4" } else { "2 od 4" };
            assert_eq!(by_macro::run(n), zeroed);
            assert_eq!(reused::run(n), format!("0 {n} 0"));
            assert_eq!(fresh("first_write", n), format!("{n} 0"));
        }
    }

    /// Posle vraćenog bloka iste veličine nema više ni prvog čekanja:
    /// alokator je dao staro mesto, i sam ga obrisao.
    #[test]
    fn a_reused_block_is_already_touched() {
        assert_eq!(fresh("twice", 3), "3 0, 0 0");
    }

    /// Broj `skip` sa slike. Zavisi od alokatora, a ne od Rusta.
    #[test]
    fn the_block_starts_after_a_header() {
        assert_eq!(fresh("skip", 0), "1020");
    }

    /// Da li je za ovaj niz tražen blok sa nulama.
    fn zeroed<T>(make: impl FnOnce() -> Vec<T>) -> bool {
        ZEROED.set(0);
        drop(black_box(make()));
        ZEROED.get() == 1
    }

    /// Redovi tabele iz prvog odeljka drugog programa.
    #[test]
    fn which_values_count_as_zero() {
        let n = 1000;
        assert!(zeroed(|| vec![0u8; n]));
        assert!(zeroed(|| vec![0.0f64; n]));
        assert!(zeroed(|| vec![false; n]));
        assert!(zeroed(|| vec!['\0'; n]));
        assert!(zeroed(|| vec![[0u32; 16]; n]));
        assert!(zeroed(|| vec![(0u32, 0u32); n]));
        assert!(zeroed(|| vec![Wrapping(0u32); n]));
        assert!(zeroed(|| vec![None::<Box<u32>>; n]));
        assert!(zeroed(|| vec![None::<NonZeroU32>; n]));
        assert!(zeroed(|| vec![None::<u32>; n]));

        assert!(!zeroed(|| vec![1u8; n]));
        assert!(!zeroed(|| vec![-0.0f64; n]));
        assert!(!zeroed(|| vec![[0u32; 17]; n]));
        assert!(!zeroed(|| vec![Points(0); n]));
        assert!(!zeroed(|| vec![Some(0u32); n]));
        assert!(!zeroed(|| vec![Vec::<u32>::new(); n]));
    }

    /// Isti niz nula dobijen drugim putem: nule upisuje program. Prvi
    /// oblik clippy i sam prijavi.
    #[test]
    #[allow(clippy::slow_vector_initialization)]
    fn other_ways_ask_for_a_plain_block() {
        let n = 1000;
        assert!(!zeroed(|| {
            let mut v = Vec::with_capacity(n);
            v.resize(n, 0u8);
            v
        }));
        assert!(!zeroed(|| std::iter::repeat_n(0u8, n).collect()));
        assert!(!zeroed(|| (0..n).map(|_| 0u8).collect()));
        assert!(!zeroed(|| (0..n).map(|_| AtomicU32::new(0)).collect()));
    }

    /// Kutija od niza ostaje u istom bloku, dakle i sa istim nulama.
    #[test]
    fn a_boxed_slice_keeps_the_zeros() {
        ZEROED.set(0);
        let v = vec![0u32; 1000];
        let before = v.as_ptr();
        let boxed = v.into_boxed_slice();
        assert_eq!((boxed.as_ptr(), ZEROED.get()), (before, 1));
    }

    #[test]
    fn minus_zero_is_not_all_zero_bits() {
        assert_eq!(0.0f32, -0.0f32);
        assert_eq!((-0.0f32).to_ne_bytes().iter().max(), Some(&0x80));
        assert_eq!((-0.0f32).to_bits(), 0x8000_0000);
    }
}
