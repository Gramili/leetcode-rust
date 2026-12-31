//! Hafmanove dužine zapisa na tri načina, i kanonski zapis nad njima.

pub mod heap;
pub mod scan;
pub mod two_queues;

pub type CodeLengths = fn(&[u64]) -> Vec<u32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, CodeLengths); 3] = [
    ("scan", scan::code_lengths),
    ("heap", heap::code_lengths),
    ("two_queues", two_queues::code_lengths),
];

/// Kanonski zapis iz dužina, pisanje bitova i dva načina čitanja.
pub mod codec {
    /// Kanonski zapisi: kraći pre dužih, a iste dužine redom po slovu.
    pub fn canonical_codes(lengths: &[u32]) -> Vec<u32> {
        let longest = lengths.iter().copied().max().unwrap_or(0) as usize;
        let mut how_many = vec![0u32; longest + 1];
        for &length in lengths.iter().filter(|&&l| l > 0) {
            how_many[length as usize] += 1;
        }
        // Prvi slobodan zapis svake dužine.
        let mut next = vec![0u32; longest + 1];
        for length in 1..=longest {
            next[length] = (next[length - 1] + how_many[length - 1]) << 1;
        }
        lengths
            .iter()
            .map(|&length| {
                if length == 0 {
                    return 0;
                }
                let code = next[length as usize];
                next[length as usize] += 1;
                code
            })
            .collect()
    }

    /// Bitovi se slažu od najvišeg bita svakog bajta.
    pub fn encode(text: &[u8], lengths: &[u32]) -> Vec<u8> {
        let codes = canonical_codes(lengths);
        let mut out = Vec::new();
        let (mut buffer, mut held) = (0u64, 0);
        for &letter in text {
            let length = lengths[usize::from(letter)];
            buffer = buffer << length | u64::from(codes[usize::from(letter)]);
            held += length;
            while held >= 8 {
                held -= 8;
                out.push((buffer >> held) as u8);
            }
        }
        if held > 0 {
            out.push((buffer << (8 - held)) as u8);
        }
        out
    }

    /// Slova redom po zapisu, i koliko ih ima svake dužine.
    fn by_code(lengths: &[u32]) -> (Vec<u8>, Vec<u32>) {
        let longest = lengths.iter().copied().max().unwrap_or(0) as usize;
        let mut how_many = vec![0u32; longest + 1];
        let length_of = |i: u8| lengths[usize::from(i)];
        let mut letters: Vec<u8> = (0..=255).filter(|&i| length_of(i) > 0).collect();
        letters.sort_by_key(|&i| length_of(i));
        for &letter in &letters {
            how_many[length_of(letter) as usize] += 1;
        }
        (letters, how_many)
    }

    /// Bit po bit, bez stabla: dovoljno je znati prvi zapis svake dužine.
    pub fn decode_by_bit(bytes: &[u8], lengths: &[u32], size: usize) -> Vec<u8> {
        let (letters, how_many) = by_code(lengths);
        let mut out = Vec::with_capacity(size);
        let mut place = 0;
        while out.len() < size {
            let (mut code, mut first, mut before) = (0, 0, 0);
            for &count in &how_many[1..] {
                let bit = bytes[place / 8] >> (7 - place % 8) & 1;
                code = code << 1 | u32::from(bit);
                place += 1;
                first <<= 1;
                if code - first < count {
                    out.push(letters[(before + code - first) as usize]);
                    break;
                }
                before += count;
                first += count;
            }
        }
        out
    }

    /// Preko tabele: sledećih `longest` bitova je indeks, a u polju piše
    /// slovo i koliko bitova stvarno troši. Za dužine do 16.
    pub fn decode_by_table(bytes: &[u8], lengths: &[u32], size: usize) -> Vec<u8> {
        let longest = lengths.iter().copied().max().unwrap_or(0);
        assert!(longest <= 16, "tabela bi bila prevelika");
        if longest == 0 {
            return Vec::new();
        }
        let codes = canonical_codes(lengths);
        let mut table = vec![(0u8, 0u8); 1 << longest];
        for (letter, (&length, &code)) in lengths.iter().zip(&codes).enumerate() {
            if length > 0 {
                let free = longest - length;
                let from = (code << free) as usize;
                table[from..from + (1 << free)].fill((letter as u8, length as u8));
            }
        }
        let mut out = Vec::with_capacity(size);
        let (mut buffer, mut held) = (0u64, 0u32);
        let mut input = bytes.iter();
        while out.len() < size {
            while held < longest {
                // Iza kraja se čitaju nule; `size` kaže kada se staje.
                buffer = buffer << 8 | u64::from(*input.next().unwrap_or(&0));
                held += 8;
            }
            let index = (buffer >> (held - longest)) as usize & (table.len() - 1);
            let (letter, length) = table[index];
            out.push(letter);
            held -= u32::from(length);
        }
        out
    }
}

/// Ukupan broj bitova: pojavljivanja puta dužina zapisa.
pub fn total_bits(counts: &[u64], lengths: &[u32]) -> u64 {
    counts
        .iter()
        .zip(lengths)
        .map(|(&c, &l)| c * u64::from(l))
        .sum()
}

/// Koliko se puta pojavljuje svaki bajt.
pub fn count_bytes(text: &[u8]) -> Vec<u64> {
    let mut counts = vec![0; 256];
    for &byte in text {
        counts[usize::from(byte)] += 1;
    }
    counts
}

#[cfg(test)]
mod tests {
    use super::*;

    fn random(mut seed: u64) -> impl FnMut() -> u64 {
        move || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        }
    }

    /// Sva rešenja daju iste dužine, jer nerešeno rešavaju isto.
    fn check(counts: &[u64]) -> Vec<u32> {
        let expected = SOLUTIONS[0].1(counts);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(counts), expected, "{name}: {counts:?}");
        }
        for (&count, &length) in counts.iter().zip(&expected) {
            assert_eq!(count == 0, length == 0);
        }
        expected
    }

    fn cost(counts: &[u64]) -> u64 {
        total_bits(counts, &check(counts))
    }

    /// Zbir 2^(−dužina); ceo prostor je tačno popunjen kad je zbir 1.
    fn kraft(lengths: &[u32]) -> f64 {
        lengths
            .iter()
            .filter(|&&l| l > 0)
            .map(|&l| 0.5f64.powi(l as i32))
            .sum()
    }

    #[test]
    fn page_examples() {
        let cost_of = |text: &str| cost(&count_bytes(text.as_bytes()));
        assert_eq!(cost_of("abrakadabra"), 23);
        // a, b, d, k, r
        assert_eq!(check(&[5, 2, 1, 1, 2]), [1, 3, 3, 3, 3]);
        assert_eq!(cost_of("abcdabcd"), 16);
    }

    #[test]
    fn edges() {
        assert_eq!(check(&[]), []);
        assert_eq!(check(&[0, 0, 0]), [0, 0, 0]);
        assert_eq!(check(&[0, 7, 0]), [0, 1, 0]);
        assert_eq!(check(&[1, u64::MAX - 1]), [1, 1]);
        assert_eq!(check(&[9; 8]), [3; 8]);
        // Pet jednakih: tri sa po dva bita i dva sa po tri.
        let mut five = check(&[4; 5]);
        five.sort_unstable();
        assert_eq!(five, [2, 2, 2, 3, 3]);
    }

    /// Najmanja cena, i najmanja najveća dužina uz tu cenu, probom svega.
    fn brute(counts: &[u64], longest: u32) -> (u64, u32) {
        fn go(counts: &[u64], longest: u32, room: u32, cost: u64, top: u32, best: &mut (u64, u32)) {
            let Some((&count, rest)) = counts.split_first() else {
                *best = (*best).min((cost, top));
                return;
            };
            for length in 1..=longest {
                let takes = 1 << (longest - length);
                if takes <= room {
                    go(
                        rest,
                        longest,
                        room - takes,
                        cost + count * u64::from(length),
                        top.max(length),
                        best,
                    );
                }
            }
        }
        let mut best = (u64::MAX, 0);
        go(counts, longest, 1 << longest, 0, 0, &mut best);
        best
    }

    #[test]
    fn optimal_and_shallowest() {
        let mut next = random(11);
        for round in 0..400 {
            let k = 2 + next() as usize % 5;
            let top = [3, 10, 100][round % 3];
            let counts: Vec<u64> = (0..k).map(|_| 1 + next() % top).collect();
            let lengths = check(&counts);
            let found = (
                total_bits(&counts, &lengths),
                *lengths.iter().max().unwrap(),
            );
            assert_eq!(found, brute(&counts, k as u32 - 1), "{counts:?}");
            assert_eq!(kraft(&lengths), 1.0);
        }
    }

    #[test]
    fn large_random() {
        let mut next = random(3);
        for k in [2, 3, 17, 256, 1000] {
            for _ in 0..20 {
                let shift = next() % 50 + 10;
                let counts: Vec<u64> = (0..k).map(|_| next() >> shift).collect();
                let lengths = check(&counts);
                if counts.iter().filter(|&&c| c > 0).count() > 1 {
                    assert!((kraft(&lengths) - 1.0).abs() < 1e-9);
                }
            }
        }
    }

    // ---------- tvrdnje iz taba „Dublje“ ----------

    /// Iza entropije se zaostaje manje od jednog bita po slovu.
    #[test]
    fn close_to_entropy() {
        let mut next = random(8);
        for _ in 0..200 {
            let counts: Vec<u64> = (0..2 + next() % 60).map(|_| 1 + next() % 5000).collect();
            let all = counts.iter().sum::<u64>() as f64;
            let entropy: f64 = counts
                .iter()
                .map(|&c| c as f64 * (all / c as f64).log2())
                .sum();
            let bits = cost(&counts) as f64;
            assert!(entropy <= bits + 1e-6 && bits < entropy + all);
        }
    }

    /// Deljenje odozgo na približne polovine (Šenon-Fano) nije najbolje.
    #[test]
    fn splitting_from_the_top_is_worse() {
        fn split(counts: &[u64]) -> u64 {
            if counts.len() < 2 {
                return 0;
            }
            let all: u64 = counts.iter().sum();
            let gap = |cut: &usize| all.abs_diff(2 * counts[..*cut].iter().sum::<u64>());
            let cut = (1..counts.len()).min_by_key(gap).unwrap();
            all + split(&counts[..cut]) + split(&counts[cut..])
        }
        let counts = [15, 7, 6, 6, 5];
        assert_eq!(split(&counts), 89);
        assert_eq!(cost(&counts), 87);
    }

    /// Fibonačijeve učestalosti daju najduži zapis: k − 1 bitova.
    #[test]
    fn fibonacci_counts_make_a_chain() {
        let mut counts = vec![1u64, 1];
        while counts.len() < 40 {
            counts.push(counts[counts.len() - 1] + counts[counts.len() - 2]);
        }
        assert_eq!(check(&counts).into_iter().max(), Some(39));
        assert_eq!(counts.iter().sum::<u64>(), 267_914_295);
        assert_eq!(check(&[1, 1, 2, 3, 5, 8]), [5, 5, 4, 3, 2, 1]);
        // Za zapis od 16 bitova dovoljan je tekst od 4180 slova.
        assert_eq!(counts[..17].iter().sum::<u64>(), 4180);
        assert_eq!(check(&counts[..17]).into_iter().max(), Some(16));
    }

    /// Dužine uz zadatu granicu, spajanjem „paketa“ (package-merge).
    fn limited(counts: &[u64], longest: u32) -> Vec<u32> {
        let mut letters: Vec<(u64, Vec<usize>)> = counts
            .iter()
            .enumerate()
            .map(|(i, &c)| (c, vec![i]))
            .collect();
        letters.sort();
        let mut list = letters.clone();
        for _ in 1..longest {
            let pairs = list
                .chunks_exact(2)
                .map(|p| (p[0].0 + p[1].0, [&p[0].1[..], &p[1].1].concat()));
            let mut merged: Vec<_> = pairs.chain(letters.iter().cloned()).collect();
            merged.sort();
            list = merged;
        }
        let mut lengths = vec![0; counts.len()];
        for (_, inside) in &list[..2 * counts.len() - 2] {
            for &i in inside {
                lengths[i] += 1;
            }
        }
        lengths
    }

    #[test]
    fn length_limit() {
        let mut next = random(21);
        for _ in 0..300 {
            let k = 3 + next() as usize % 4;
            let counts: Vec<u64> = (0..k)
                .map(|_| 1 + (next() % 200) * (next() % 200))
                .collect();
            for longest in 3..=5 {
                let lengths = limited(&counts, longest);
                assert!(lengths.iter().all(|&l| l <= longest) && kraft(&lengths) <= 1.0);
                assert_eq!(total_bits(&counts, &lengths), brute(&counts, longest).0);
            }
        }
        // Bez granice 45 bitova i zapis od 5, sa granicom 3 bita 47.
        let counts = [1, 1, 2, 3, 5, 8];
        assert_eq!(
            (cost(&counts), total_bits(&counts, &limited(&counts, 3))),
            (45, 47)
        );
    }

    #[test]
    fn canonical_example() {
        let codes = codec::canonical_codes(&[1, 3, 3, 3, 3]);
        assert_eq!(codes, [0b0, 0b100, 0b101, 0b110, 0b111]);
        assert_eq!(
            codec::canonical_codes(&[2, 1, 3, 3]),
            [0b10, 0b0, 0b110, 0b111]
        );
    }

    #[test]
    fn round_trip() {
        let mut next = random(77);
        let mut texts: Vec<Vec<u8>> = vec![vec![], vec![7], vec![9; 100], (0..=255).collect()];
        for _ in 0..200 {
            let (size, shift) = (next() % 600, next() % 8);
            texts.push((0..size).map(|_| (next() as u8) >> shift).collect());
        }
        for text in texts {
            let counts = count_bytes(&text);
            let lengths = check(&counts);
            let bytes = codec::encode(&text, &lengths);
            assert_eq!(
                bytes.len() as u64,
                total_bits(&counts, &lengths).div_ceil(8)
            );
            assert_eq!(codec::decode_by_bit(&bytes, &lengths, text.len()), text);
            assert_eq!(codec::decode_by_table(&bytes, &lengths, text.len()), text);
        }
    }

    /// Nijedan zapis nije početak drugog.
    #[test]
    fn no_code_starts_another() {
        let mut next = random(4);
        for _ in 0..50 {
            let counts: Vec<u64> = (0..30)
                .map(|_| 1 + (next() >> (next() % 40 + 24)))
                .collect();
            let lengths = check(&counts);
            let codes = codec::canonical_codes(&lengths);
            for (i, (&a, &x)) in lengths.iter().zip(&codes).enumerate() {
                for (j, (&b, &y)) in lengths.iter().zip(&codes).enumerate() {
                    assert!(i == j || a > b || y >> (b - a) != x);
                }
            }
        }
    }
}
