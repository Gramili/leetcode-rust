//! Reči po dužini, pa pretraga u dubinu sa pamćenjem slepih mesta.
//! Vreme O(n log n + D · L²), memorija O(D).

use std::collections::HashSet;

pub fn find_all_concatenated_words_in_a_dict(mut words: Vec<String>) -> Vec<String> {
    /// Da li se ostatak rastavlja na reči iz skupa? `dead[k]` pamti da
    /// poslednjih k slova reči ne može.
    fn splits(rest: &str, set: &HashSet<String>, dead: &mut [bool]) -> bool {
        if rest.is_empty() {
            return true;
        }
        if dead[rest.len()] {
            return false;
        }
        for cut in 1..=rest.len() {
            let (head, tail) = rest.split_at(cut);
            if set.contains(head) && splits(tail, set, dead) {
                return true;
            }
        }
        dead[rest.len()] = true;
        false
    }

    // Delovi su uvek kraći od cele reči, pa su do njenog reda u skupu.
    words.sort_by_key(String::len);
    let mut set = HashSet::new();
    let mut answer = Vec::new();
    for word in words {
        let mut dead = vec![false; word.len() + 1];
        if !word.is_empty() && splits(&word, &set, &mut dead) {
            // Spojena reč ne ide u skup: umesto nje služe njeni delovi.
            answer.push(word);
        } else {
            set.insert(word);
        }
    }
    answer
}
