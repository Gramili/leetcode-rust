//! Svaku reč uporedi redom sa prvom rečju svake grupe.
//! Vreme O(k · n²), dodatna memorija O(1) pored rezultata.

pub fn group_strings(strings: Vec<String>) -> Vec<Vec<String>> {
    /// Da li se od jedne reči dobija druga kad se sva slova pomere isto?
    fn same_shift(a: &str, b: &str) -> bool {
        if a.len() != b.len() {
            return false;
        }
        // Za koliko mesta unapred ide svako slovo; posle z dolazi opet a.
        let mut shifts = a
            .bytes()
            .zip(b.bytes())
            .map(|(from, to)| (to + 26 - from) % 26);
        // Prvo slovo zadaje pomeraj, a sva ostala moraju da ga ponove.
        let first = shifts.next();
        shifts.all(|shift| Some(shift) == first)
    }

    let mut groups: Vec<Vec<String>> = Vec::new();
    for word in strings {
        // Prva reč zastupa celu grupu: ostale su pomerene u odnosu na nju.
        match groups.iter_mut().find(|g| same_shift(&g[0], &word)) {
            Some(group) => group.push(word),
            // Nijedna grupa nije njena, pa počinje nova.
            None => groups.push(vec![word]),
        }
    }
    groups
}
