//! Uređivanje bez poređenja: brojanjem, i cifru po cifru od najniže ili od
//! najviše. Uređuju se zapisi po celobrojnom ključu, a jednaki ostaju redom.

pub mod counting;
pub mod lsd;
pub mod msd;

pub type Sorter = fn(&mut [i32]);

/// Sva rešenja nad golim brojevima; ime je ime modula, a njega koristi i
/// stranica sa animacijom.
pub const SOLUTIONS: [(&str, Sorter); 3] = [
    ("counting", |v| counting::sort(v, |x| *x)),
    ("lsd", |v| lsd::sort(v, |x| *x)),
    ("msd", |v| msd::sort(v, |x| *x)),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Record = (i32, usize);
    type RecordSorter = fn(&mut [Record]);
    const RECORDS: [(&str, RecordSorter); 3] = [
        ("counting", |v| counting::sort(v, |x| x.0)),
        ("lsd", |v| lsd::sort(v, |x| x.0)),
        ("msd", |v| msd::sort(v, |x| x.0)),
    ];

    /// Poredi sa stabilnim sortiranjem iz biblioteke, sa oznakama. Brojanje
    /// se preskače kad je raspon toliki da brojači ne bi stali u memoriju.
    fn check(keys: &[i32]) {
        let input: Vec<Record> = keys.iter().copied().zip(0..).collect();
        let mut expected = input.clone();
        expected.sort_by_key(|x| x.0);
        let low = keys.iter().min().copied().unwrap_or(0);
        let high = keys.iter().max().copied().unwrap_or(0);
        let wide = high.abs_diff(low) > 1 << 22;
        for (name, sort) in RECORDS {
            if wide && name == "counting" {
                continue;
            }
            let mut got = input.clone();
            sort(&mut got);
            assert_eq!(got, expected, "{name}: {keys:?}");
        }
    }

    fn random(mut seed: u64) -> impl FnMut() -> u64 {
        move || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        }
    }

    #[test]
    fn page_example() {
        check(&[412, 35, 417, 230, 35, 208, 431, 217]);
        check(&[3, 1, 2, 1, 3, 0, 2, 1]);
    }

    #[test]
    fn edge_cases() {
        check(&[]);
        check(&[7]);
        check(&[2, 1]);
        check(&[5; 300]);
        check(&[-1, 0, 1, -256, 256, -257, 255, -255]);
        check(&[i32::MAX, 0, i32::MIN, 0, i32::MAX, i32::MIN, -1]);
        // Cela širina i32, a dovoljno članova da se grupe zaista dele.
        let ends: Vec<i32> = (0..200)
            .map(|i| [i32::MIN, -1, 0, 1, i32::MAX][i % 5])
            .collect();
        check(&ends);
    }

    #[test]
    fn all_short_inputs() {
        for n in 0..=5u32 {
            for code in 0..5i32.pow(n) {
                let input: Vec<i32> = (0..n).map(|k| code / 5i32.pow(k) % 5 - 2).collect();
                check(&input);
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut next = random(0x9E37_79B9_7F4A_7C15);
        for n in [0, 1, 2, 10, 31, 32, 33, 34, 100, 257, 1000, 5000] {
            for spread in [3, 256, 257, 70_000, 1 << 21, 1 << 32] {
                for _ in 0..2 {
                    let half = spread / 2;
                    let input: Vec<i32> = (0..n)
                        .map(|_| (next() % spread) as i64 - half as i64)
                        .map(|x| x as i32)
                        .collect();
                    check(&input);
                }
            }
        }
    }

    /// Prolazi od najniže cifre, sa zadatim prolazom po jednoj cifri.
    fn by_digits(v: &mut Vec<u32>, base: u32, digits: u32, stable: bool) {
        for d in 0..digits {
            let digit = |x: &u32| (x / base.pow(d) % base) as usize;
            let mut buckets = vec![Vec::new(); base as usize];
            for x in v.iter() {
                buckets[digit(x)].push(*x);
            }
            if !stable {
                buckets.iter_mut().for_each(|b| b.reverse());
            }
            *v = buckets.concat();
        }
    }

    /// Scena tvrdi: isti prolazi, ali nestabilni, daju pogrešan niz.
    #[test]
    fn unstable_pass_breaks_the_order() {
        let input = vec![412, 35, 417, 230, 35, 208, 431, 217];
        let mut good = input.clone();
        by_digits(&mut good, 10, 3, true);
        assert!(good.is_sorted());
        let mut bad = input;
        by_digits(&mut bad, 10, 3, false);
        assert_eq!(bad, [35, 35, 230, 217, 208, 431, 412, 417]);
    }

    /// Bez okretanja bita znaka negativni završe iza pozitivnih.
    #[test]
    fn sign_bit() {
        assert!(-1i32 as u32 > i32::MAX as u32);
        let flip = |x: i32| (x ^ i32::MIN) as u32;
        let ordered = [i32::MIN, -300, -1, 0, 1, 300, i32::MAX];
        assert!(ordered.is_sorted_by_key(|&x| flip(x)));
        assert!(!ordered.is_sorted_by_key(|&x| x as u32));
    }

    /// Ključ za `f64` iz teksta: isti poredak kao `total_cmp`.
    #[test]
    fn float_key_matches_total_cmp() {
        fn key(x: f64) -> u64 {
            let bits = x.to_bits();
            if x.is_sign_negative() {
                !bits
            } else {
                bits ^ (1 << 63)
            }
        }
        let mut next = random(3);
        let mut v: Vec<f64> = (0..2000).map(|_| f64::from_bits(next())).collect();
        v.extend([0.0, -0.0, 1.5, -1.5, f64::INFINITY, f64::NEG_INFINITY]);
        v.extend([f64::NAN, -f64::NAN, f64::MIN_POSITIVE, 5e-324, -5e-324]);
        for a in &v {
            for b in &v[1990..] {
                assert_eq!(key(*a).cmp(&key(*b)), a.total_cmp(b), "{a} {b}");
            }
        }
        // Brojevi sa slike u „Dublje“.
        let shown = [-2.5, -1.0, 0.0, 1.0, 2.5];
        assert!(shown.is_sorted_by_key(|&x| key(x)));
        let raw: Vec<u64> = shown.iter().map(|x| x.to_bits()).collect();
        assert_eq!(raw[0], 0xC004_0000_0000_0000);
        assert_eq!(raw[1], 0xBFF0_0000_0000_0000);
        assert_eq!(raw[3], 0x3FF0_0000_0000_0000);
        assert_eq!(raw[4], 0x4004_0000_0000_0000);
        assert_eq!(key(-2.5), 0x3FFB_FFFF_FFFF_FFFF);
        assert_eq!(key(-1.0), 0x400F_FFFF_FFFF_FFFF);
        assert_eq!(key(1.0), 0xBFF0_0000_0000_0000);
    }
}
