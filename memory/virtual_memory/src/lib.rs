//! Virtual memory and pages: adresa u programu nije mesto u RAM-u.
//!
//! Dva programa čitaju `/proc/self/pagemap`, pa rade samo na Linux-u.

pub mod first_touch;
pub mod split;
pub mod translate;
pub mod zeroed;

#[cfg(test)]
mod tests {
    use super::*;
    use std::hint::black_box;

    const PAGE: usize = 4096;

    /// Pušta program u novom procesu. U istom procesu bi drugi poziv
    /// mogao da dobije memoriju koja je već korišćena.
    fn fresh(program: &str, n: usize) -> String {
        let out = std::process::Command::new(std::env::current_exe().unwrap())
            .args(["--exact", "tests::child", "--nocapture"])
            .env("PAGES_RUN", format!("{program} {n}"))
            .output()
            .unwrap();
        let text = String::from_utf8(out.stdout).unwrap();
        let line = text.lines().find_map(|l| l.split_once("rezultat: "));
        line.unwrap().1.to_string()
    }

    /// Radi samo kad ga pozove `fresh`.
    #[test]
    fn child() {
        let Ok(asked) = std::env::var("PAGES_RUN") else {
            return;
        };
        let (program, n) = asked.split_once(' ').unwrap();
        let n = n.parse().unwrap();
        let result = match program {
            "first_touch" => first_touch::run(n),
            "skip" => {
                let block: Vec<u32> = Vec::with_capacity(65 * 1024);
                block.as_ptr().align_offset(PAGE).to_string()
            }
            _ => zeroed::run(n),
        };
        println!("rezultat: {result}");
    }

    #[test]
    fn page_example() {
        assert_eq!(split::run(2), "1 3904");
        assert_eq!(translate::run(2), "8212 -> 20");
        assert_eq!(fresh("first_touch", 2), "0 2");
        assert_eq!(fresh("zeroed", 2), "2 64");
    }

    #[test]
    fn every_input_on_the_page() {
        let splits = ["0 4000", "1 3904", "2 3808", "3 3712"];
        for (n, split) in (1..=4).zip(splits) {
            assert_eq!(split::run(n), split);
            assert_eq!(translate::run(n), format!("{} -> 20", n * PAGE + 20));
            assert_eq!(fresh("first_touch", n), format!("0 {n}"));
            assert_eq!(fresh("zeroed", n), format!("{n} 64"));
        }
    }

    /// Broj `skip` sa slike. Zavisi od alokatora, a ne od Rusta.
    #[test]
    fn the_block_starts_after_a_header() {
        assert_eq!(fresh("skip", 0), "1020");
    }

    /// Poslednje tri heksadecimalne cifre su mesto unutar stranice.
    #[test]
    fn three_hex_digits() {
        assert_eq!(PAGE, 0x1000);
        for n in 1..=4 {
            let at = 4000 * n;
            assert_eq!((at >> 12, at & 0xfff), (at / PAGE, at % PAGE));
        }
        assert_eq!([4000, 8000, 12000, 16000], [0xfa0, 0x1f40, 0x2ee0, 0x3e80]);
    }

    /// Koliko stranica RAM-a drži ceo program.
    fn resident() -> usize {
        let text = std::fs::read_to_string("/proc/self/statm").unwrap();
        text.split(' ').nth(1).unwrap().parse().unwrap()
    }

    /// Čitanje netaknutih nula popuni tabelu stranica, ali RAM ne raste.
    #[test]
    fn reading_zeros_takes_no_ram() {
        let zeros = vec![0u32; (16_384 + 1) * 1024];
        let before = resident();
        let sum: u32 = zeros.iter().step_by(1024).sum();
        assert_eq!(black_box(sum), 0);
        assert_eq!(zeroed::in_ram(zeros.as_ptr()), 64);
        assert!(resident() < before + 4000);
    }

    /// `clear` menja samo dužinu: stranice ostaju zauzete.
    #[test]
    fn clear_keeps_the_pages() {
        let mut block = vec![1u32; 65 * 1024];
        block.clear();
        assert_eq!(first_touch::in_ram(black_box(&block).as_ptr()), 64);
    }

    /// Obećanje ima granicu: toliko adresa program uopšte nema.
    #[test]
    fn too_large_is_refused() {
        let mut block: Vec<u8> = Vec::new();
        assert!(block.try_reserve_exact(1 << 47).is_err());
        assert_eq!(block.capacity(), 0);
    }
}
