//! Svaku reč uporedi redom sa predstavnikom svake grupe.
//! Vreme O(k · n²), dodatna memorija O(1) pored rezultata.

pub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {
    /// Da li dve reči imaju ista slova, svako isti broj puta?
    fn same_letters(a: &str, b: &str) -> bool {
        if a.len() != b.len() {
            return false;
        }
        // Prva reč dodaje, druga oduzima; na kraju sve mora biti nula.
        let mut balance = [0_i32; 26];
        for (x, y) in a.bytes().zip(b.bytes()) {
            balance[usize::from(x - b'a')] += 1;
            balance[usize::from(y - b'a')] -= 1;
        }
        balance.iter().all(|&left| left == 0)
    }

    let mut groups: Vec<Vec<String>> = Vec::new();
    for word in strs {
        // Dovoljno je pitati prvu reč: sve ostale imaju ista slova.
        match groups.iter_mut().find(|g| same_letters(&g[0], &word)) {
            Some(group) => group.push(word),
            // Nijedna grupa nije njena, pa počinje nova.
            None => groups.push(vec![word]),
        }
    }
    groups
}
