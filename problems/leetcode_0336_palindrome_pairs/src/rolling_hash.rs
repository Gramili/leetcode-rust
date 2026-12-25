//! Kotrljajući heš: početak i kraj reči kao broj, bez čitanja iznova.

use std::collections::HashMap;

pub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {
    const BASE: u64 = 911_382_323;
    const MOD: u64 = (1 << 61) - 1; // prost broj

    /// Ostatak do kraja, da bi isti tekst uvek dao isti broj.
    fn reduce(x: u64) -> u64 {
        if x >= MOD { x - MOD } else { x }
    }

    /// Ostatak proizvoda: 2⁶¹ daje ostatak 1, pa se gornji bitovi samo
    /// dodaju donjim.
    fn fold(product: u128) -> u64 {
        (product as u64 & MOD) + (product >> 61) as u64
    }

    fn times(a: u64, b: u64) -> u64 {
        reduce(fold(u128::from(a) * u128::from(b)))
    }

    /// Dopisuje slovo na kraj teksta. Baza ima 30 bita, pa zbir jedva
    /// prelazi MOD, i puno svođenje može da sačeka.
    fn push(hash: u64, letter: u8) -> u64 {
        fold(u128::from(hash) * u128::from(BASE) + u128::from(letter))
    }

    /// Isto što i palindromic_ends, ali u O(n) za svaku reč.
    fn manacher(word: &[u8]) -> Vec<(bool, bool)> {
        // Sredine redom: 0 je ispred prvog slova, 1 na njemu, 2 iza
        // njega. Sredina na slovu ima neparan palindrom, ona između
        // slova paran, a radius je njegova dužina.
        let last = 2 * word.len();
        let mut ends = vec![(false, false); word.len() + 1];
        let mut radius = vec![0; last + 1];
        // palindrom koji do sada seže najdalje udesno
        let (mut center, mut right) = (0, 0);
        for i in 0..=last {
            // ogledalo sa leve strane, ali samo do poznatog kraja
            let mut r = if i < right {
                radius[2 * center - i].min(right - i)
            } else {
                i % 2
            };
            // po jedno slovo sa obe strane, dok se slažu
            while r < i && i + r < last {
                if word[(i - r) / 2 - 1] != word[(i + r) / 2] {
                    break;
                }
                r += 2;
            }
            radius[i] = r;
            if i + r > right {
                (center, right) = (i, i + r);
            }
            if r == i {
                ends[r].0 = true;
            }
            if i + r == last {
                ends[r].1 = true;
            }
        }
        ends
    }

    /// Koliko parova slova se slaže, od krajeva ka sredini.
    fn matching(part: &[u8]) -> usize {
        let (left, right) = part.split_at(part.len() / 2);
        let pairs = left.iter().zip(right.iter().rev());
        pairs.take_while(|(a, b)| a == b).count()
    }

    /// Na mestu `len` piše da li je palindrom početak te dužine, i da li
    /// je palindrom kraj te dužine.
    fn palindromic_ends(word: &[u8]) -> Vec<(bool, bool)> {
        let n = word.len();
        let mut ends = vec![(false, false); n + 1];
        // prazan deo je palindrom
        ends[0] = (true, true);
        let mut steps = 0;
        for len in 1..=n {
            // Spoljna slova odbace skoro svaki deo obične reči.
            if word[0] == word[len - 1] {
                let same = matching(&word[..len]);
                ends[len].0 = same == len / 2;
                steps += same;
            }
            if word[n - 1] == word[n - len] {
                let same = matching(&word[n - len..]);
                ends[len].1 = same == len / 2;
                steps += same;
            }
            // Reč se previše ponavlja: Manacher ne čita ništa dvaput.
            if steps > 4 * n {
                return manacher(word);
            }
        }
        ends
    }

    // Broj obrnute reči -> poslednja takva reč. Reči sa istim brojem su
    // ulančane kroz next, pa ni sudar ne može da sakrije nijednu.
    let mut first = HashMap::with_capacity(words.len());
    let next: Vec<Option<usize>> = words
        .iter()
        .enumerate()
        .map(|(j, word)| {
            let hash = word.bytes().rev().fold(0, push);
            first.insert(reduce(hash), j)
        })
        .collect();
    // Reč j koja je, čitana unazad, jednaka datom delu.
    let partner = |hash: u64, part: &[u8]| {
        let mut at = first.get(&hash).copied();
        while let Some(j) = at {
            // jednaki brojevi su samo nagoveštaj, presuđuju slova
            if words[j].bytes().rev().eq(part.iter().copied()) {
                break;
            }
            at = next[j];
        }
        at
    };

    // powers[k] je BASE na k
    let longest = words.iter().map(String::len).max().unwrap_or(0);
    let mut powers = vec![1; longest + 1];
    for k in 1..=longest {
        powers[k] = times(powers[k - 1], BASE);
    }

    let mut pairs = Vec::new();
    let mut hashes = vec![0];
    for (i, word) in words.iter().enumerate() {
        let word = word.as_bytes();
        let ends = palindromic_ends(word);
        // hashes[k] je broj početka dužine k
        hashes.truncate(1);
        let mut hash = 0;
        for &letter in word {
            hash = push(hash, letter);
            hashes.push(reduce(hash));
        }
        for cut in 0..=word.len() {
            let (head, tail) = word.split_at(cut);
            // Kraj je palindrom: početku treba par sa desne strane.
            if ends[tail.len()].1 {
                // reč koja je i sama palindrom ne sme uz samu sebe
                let found = partner(hashes[cut], head);
                if let Some(j) = found.filter(|&j| j != i) {
                    pairs.push(vec![i as i32, j as i32]);
                }
            }
            // Početak je palindrom: kraju treba par sa leve strane.
            if cut > 0 && ends[cut].0 {
                // broj kraja: ceo tekst bez pomerenog početka
                let shifted = times(hashes[cut], powers[tail.len()]);
                let rest = reduce(hashes[word.len()] + MOD - shifted);
                if let Some(j) = partner(rest, tail).filter(|&j| j != i) {
                    pairs.push(vec![j as i32, i as i32]);
                }
            }
        }
    }
    pairs
}
