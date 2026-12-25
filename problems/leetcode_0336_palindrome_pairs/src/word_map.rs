//! Mapa obrnutih reči: svaka reč se preseče na svakom mestu.

use std::collections::HashMap;

pub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {
    fn is_palindrome(part: &[u8]) -> bool {
        (0..part.len() / 2).all(|k| part[k] == part[part.len() - 1 - k])
    }

    // Obrnuta reč -> njen broj. Pitanje „postoji li ovaj deo unazad“
    // tako postaje obično traženje, bez okretanja dela.
    let by_reversed: HashMap<Vec<u8>, usize> = words
        .iter()
        .enumerate()
        .map(|(i, word)| (word.bytes().rev().collect(), i))
        .collect();

    let mut pairs = Vec::new();
    for (i, word) in words.iter().enumerate() {
        let word = word.as_bytes();
        for cut in 0..=word.len() {
            let (head, tail) = word.split_at(cut);
            // Kraj je palindrom: početku treba par sa desne strane.
            if is_palindrome(tail) {
                // reč koja je i sama palindrom ne sme uz samu sebe
                let found = by_reversed.get(head);
                if let Some(&j) = found.filter(|&&j| j != i) {
                    pairs.push(vec![i as i32, j as i32]);
                }
            }
            // Početak je palindrom: kraju treba par sa leve strane.
            // Prazan početak se preskače: taj par već nađe druga reč.
            if cut > 0 && is_palindrome(head) {
                // sada je ova reč desni deo spoja
                let found = by_reversed.get(tail);
                if let Some(&j) = found.filter(|&&j| j != i) {
                    pairs.push(vec![j as i32, i as i32]);
                }
            }
        }
    }
    pairs
}
