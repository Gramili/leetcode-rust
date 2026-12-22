//! Sortiranje: umetanjem i spajanjem, na istom ulazu.

pub mod insertion;
pub mod merge_sort;

pub type Sorter = fn(&mut [i64]);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Sorter); 2] = [
    ("insertion", insertion::sort),
    ("merge_sort", merge_sort::sort),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(input: &[i64]) {
        let mut expected = input.to_vec();
        expected.sort();
        for (name, sort) in SOLUTIONS {
            let mut got = input.to_vec();
            sort(&mut got);
            assert_eq!(got, expected, "{name}: input={input:?}");
        }
    }

    #[test]
    fn examples() {
        check(&[]);
        check(&[7]);
        check(&[1, 2, 3, 5, 8, 9]);
        check(&[9, 8, 5, 3, 2, 1]);
        check(&[4, 1, 4, 1, 4]);
        check(&[-3, 10, -3, 0, i64::MIN, i64::MAX]);
    }

    /// Svi nizovi do 6 elemenata od 4 vrednosti. Tu su sve podele dužina 1, 2
    /// i 3 na parne i neparne polovine, i svaki redosled trošenja: leva
    /// polovina prva prazna, desna prva prazna, naizmenično, i sve jednako.
    #[test]
    fn all_short_inputs() {
        for n in 0..=6u32 {
            for code in 0..4i64.pow(n) {
                let input: Vec<i64> = (0..n).map(|k| code / 4i64.pow(k) % 4).collect();
                check(&input);
            }
        }
    }

    /// Dužine oko stepena dvojke, gde se menja broj nivoa deljenja.
    #[test]
    fn lengths_around_powers_of_two() {
        for n in [63, 64, 65, 127, 128, 129, 255, 256, 257, 1_023, 1_025] {
            check(&(0..n).map(|i| i * 7_919 % 1_009).collect::<Vec<i64>>());
            check(&(0..n).rev().collect::<Vec<i64>>());
        }
    }

    /// Stabilnost. Dva jednaka `i64` ne mogu da se razlikuju, pa je nad njima
    /// ne može proveriti nijedan test. Zato se izvorni kod rešenja prevede sa
    /// zapisom umesto `i64`, koji se poredi samo po ključu, a nosi i oznaku.
    /// Isti test sa namerno pokvarenim poređenjem mora da padne.
    #[test]
    fn stable() {
        let insertion = include_str!("insertion.rs");
        let merge = include_str!("merge_sort.rs");
        assert!(keeps_order("insertion", insertion));
        assert!(keeps_order("merge", merge));

        let broken = insertion.replace("v[hole - 1] > x", "v[hole - 1] >= x");
        assert_ne!(broken, insertion);
        assert!(!keeps_order("insertion_broken", &broken));
        let broken = merge.replace("v[i] <= v[j]", "v[i] < v[j]");
        assert_ne!(broken, merge);
        assert!(!keeps_order("merge_broken", &broken));
    }

    /// Prevede rešenje za zapise i pusti ga na mnogo nizova sa ponavljanjima.
    fn keeps_order(name: &str, source: &str) -> bool {
        let solution = source
            .lines()
            .filter(|l| !l.starts_with("//!"))
            .collect::<Vec<_>>()
            .join("\n")
            .replace("i64", "Item")
            .replace("vec![0;", "vec![Item { key: 0, tag: 0 };");
        let program = format!("{STABILITY_PROGRAM}\n{solution}\n");

        let dir = std::env::temp_dir().join(format!("stable_{name}_{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(dir.join("main.rs"), program).unwrap();
        let built = std::process::Command::new("rustc")
            .args([
                "--edition",
                "2021",
                "-A",
                "warnings",
                "-o",
                "main",
                "main.rs",
            ])
            .current_dir(&dir)
            .status()
            .unwrap();
        assert!(built.success(), "{name}: ne prevodi se");
        let status = std::process::Command::new(dir.join("main"))
            .status()
            .unwrap();
        std::fs::remove_dir_all(&dir).unwrap();
        // 0 je stabilno, 1 nije; sve drugo je greška u samom programu.
        match status.code() {
            Some(0) => true,
            Some(1) => false,
            other => panic!("{name}: izlaz {other:?}"),
        }
    }

    const STABILITY_PROGRAM: &str = r#"
#[derive(Clone, Copy, Debug)]
struct Item { key: u32, tag: usize }
impl PartialEq for Item {
    fn eq(&self, other: &Self) -> bool { self.key == other.key }
}
impl PartialOrd for Item {
    fn partial_cmp(&self, other: &Self) -> Option<std::cmp::Ordering> {
        self.key.partial_cmp(&other.key)
    }
}
fn main() {
    for n in 0..=7u32 {
        for code in 0..3u32.pow(n) {
            let mut v: Vec<Item> = (0..n)
                .map(|k| Item { key: code / 3u32.pow(k) % 3, tag: k as usize })
                .collect();
            sort(&mut v);
            for p in v.windows(2) {
                if p[0].key > p[1].key { std::process::exit(2); }
                if p[0].key == p[1].key && p[0].tag > p[1].tag { std::process::exit(1); }
            }
        }
    }
}
"#;

    /// Niz od nula do pedeset elemenata, sa malim vrednostima (puno ponavljanja)
    /// i velikim (bez ponavljanja), uz fiksno seme, da test ostane ponovljiv.
    #[test]
    fn random_inputs() {
        let mut seed: u64 = 0x9E37_79B9_7F4A_7C15;
        let mut next = move || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        };
        for n in 0..=50 {
            for round in 0..20 {
                let spread = if round % 2 == 0 { 5 } else { u64::MAX };
                let input: Vec<i64> = (0..n)
                    .map(|_| (next() % spread) as i64 - spread as i64 / 2)
                    .collect();
                check(&input);
            }
        }
    }
}
