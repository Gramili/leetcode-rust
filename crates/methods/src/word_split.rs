//! Tekst bez razmaka rastavljen na reči iz rečnika: heštegovi, imena
//! domena, spojene reči u pretrazi, složenice, pisma bez razmaka.
//!
//! Sve radi po granicama znakova (UTF-8), pa važi i za ćirilicu i kineski.
//! `best[k]` je najbolje rastavljanje prvih k znakova: DP nad prefiksima.

use std::collections::HashSet;

/// Bajtovski položaji granica znakova, sa krajem teksta.
fn boundaries(text: &str) -> Vec<usize> {
    text.char_indices()
        .map(|(at, _)| at)
        .chain([text.len()])
        .collect()
}

/// Rastavljanje najmanje ukupne cene. `cost(reč)` je `None` za reč koje
/// nema, a inače cena (1 za „najmanje reči“, ili npr. −log učestalosti za
/// „najverovatnije“). Reč nije duža od `longest` znakova. O(n · longest)
/// poziva `cost`. `None` ako tekst ne može da se rastavi.
pub fn split_best(
    text: &str,
    longest: usize,
    cost: impl Fn(&str) -> Option<u64>,
) -> Option<Vec<&str>> {
    let at = boundaries(text);
    let n = at.len() - 1;
    // best[k] = (cena, gde počinje poslednja reč) za prvih k znakova.
    let mut best: Vec<Option<(u64, usize)>> = vec![None; n + 1];
    best[0] = Some((0, 0));
    for end in 1..=n {
        for start in end.saturating_sub(longest)..end {
            let Some((before, _)) = best[start] else {
                continue;
            };
            let word = &text[at[start]..at[end]];
            let better = |&c: &u64| best[end].is_none_or(|(b, _)| before + c < b);
            if let Some(c) = cost(word).filter(better) {
                best[end] = Some((before + c, start));
            }
        }
    }
    best[n]?;
    let mut words = Vec::new();
    let mut end = n;
    while end > 0 {
        let start = best[end]?.1;
        words.push(&text[at[start]..at[end]]);
        end = start;
    }
    words.reverse();
    Some(words)
}

/// Najduža reč rečnika, u znakovima. Računa se jednom po rečniku, ne po
/// tekstu: kod velikog rečnika traje duže od rastavljanja kratkog teksta.
pub fn longest_word(words: &HashSet<&str>) -> usize {
    words.iter().map(|w| w.chars().count()).max().unwrap_or(0)
}

/// Rastavljanje na najmanje reči iz skupa; `longest` je iz `longest_word`.
pub fn split_words<'a>(
    text: &'a str,
    words: &HashSet<&str>,
    longest: usize,
) -> Option<Vec<&'a str>> {
    split_best(text, longest, |w| words.contains(w).then_some(1))
}

/// Sva rastavljanja, najviše `limit` (može ih biti eksponencijalno mnogo).
/// Prvo se od kraja izračuna odakle se uopšte stiže do kraja, pa pretraga
/// nikad ne ulazi u slepu ulicu (zadatak 140).
pub fn all_splits<'a>(
    text: &'a str,
    words: &HashSet<&str>,
    longest: usize,
    limit: usize,
) -> Vec<Vec<&'a str>> {
    let at = boundaries(text);
    let n = at.len() - 1;
    let fits = |s: usize, e: usize| words.contains(&text[at[s]..at[e]]);
    let mut finish = vec![false; n + 1];
    finish[n] = true;
    for start in (0..n).rev() {
        finish[start] = (start + 1..=n.min(start + longest)).any(|e| finish[e] && fits(start, e));
    }
    let mut out = Vec::new();
    // Stek (početak, reči do sada), bez rekurzije.
    let mut stack = vec![(0, Vec::new())];
    while let Some((start, path)) = stack.pop() {
        if out.len() == limit {
            break;
        }
        if start == n {
            out.push(path);
            continue;
        }
        for end in (start + 1..=n.min(start + longest)).rev() {
            if finish[end] && fits(start, end) {
                let mut longer = path.clone();
                longer.push(&text[at[start]..at[end]]);
                stack.push((end, longer));
            }
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn splits() {
        let words: HashSet<&str> = ["car", "ca", "rs", "cars", "s"].into_iter().collect();
        // Pohlepno „najduža reč“ bi uzelo „car“ pa ostalo „rs“; ovde to
        // prolazi, ali kod „cars“ + „rs“ bi prvo „cars“ zaglavilo na „rs“
        // da „rs“ nije reč. DP proba sve početke, pa ne zavisi od toga.
        assert_eq!(
            split_words("carrs", &words, longest_word(&words)),
            Some(vec!["car", "rs"])
        );
        assert_eq!(split_words("carx", &words, longest_word(&words)), None);
        assert_eq!(split_words("", &words, longest_word(&words)), Some(vec![]));
        let mut all = all_splits("carss", &words, longest_word(&words), 100);
        all.sort();
        assert_eq!(
            all,
            [
                vec!["ca", "rs", "s"],
                vec!["car", "s", "s"],
                vec!["cars", "s"]
            ]
        );
        let city: HashSet<&str> = ["нови", "сад", "но", "висад"].into_iter().collect();
        assert_eq!(
            split_words("новисад", &city, longest_word(&city)),
            Some(vec!["но", "висад"])
        );
        assert_eq!(
            all_splits("новисад", &city, longest_word(&city), 100).len(),
            2
        );
        // Ograničenje broja: „aaaa…“ ima eksponencijalno mnogo rastavljanja.
        let a: HashSet<&str> = ["a", "aa"].into_iter().collect();
        assert_eq!(
            all_splits(&"a".repeat(40), &a, longest_word(&a), 50).len(),
            50
        );
        assert!(all_splits(&format!("{}b", "a".repeat(40)), &a, longest_word(&a), 50).is_empty());
    }

    #[test]
    fn agrees_with_brute_force() {
        fn count(text: &str, words: &HashSet<&str>) -> usize {
            if text.is_empty() {
                return 1;
            }
            (1..=text.len())
                .filter(|&e| words.contains(&text[..e]))
                .map(|e| count(&text[e..], words))
                .sum()
        }
        let words: HashSet<&str> = ["a", "ab", "b", "ba", "bab", "aab"].into_iter().collect();
        let mut seed = 0x9E37_79B9_7F4A_7C15_u64;
        for len in 0..14 {
            let text: String = (0..len)
                .map(|_| {
                    seed ^= seed << 13;
                    seed ^= seed >> 7;
                    seed ^= seed << 17;
                    if seed.is_multiple_of(2) { 'a' } else { 'b' }
                })
                .collect();
            let all = all_splits(&text, &words, longest_word(&words), usize::MAX);
            assert_eq!(all.len(), count(&text, &words));
            let fewest = split_words(&text, &words, longest_word(&words)).map(|w| w.len());
            assert_eq!(fewest, all.iter().map(Vec::len).min());
            for split in &all {
                assert_eq!(split.concat(), text);
            }
        }
    }
}
