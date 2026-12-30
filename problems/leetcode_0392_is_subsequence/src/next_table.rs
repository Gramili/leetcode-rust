//! Tabela sledećih pojava: za svako mesto i svako slovo, gde je prvo dalje.

/// Red `i` kaže gde je od mesta i nadalje prvo a, prvo b, i tako do z.
pub fn is_subsequence(s: String, t: String) -> bool {
    /// Pravi se jednom za t i ne zavisi od s. Vrednost n znači „nema ga“.
    fn prepare(t: &[u8]) -> Vec<[u32; 26]> {
        let n = t.len();
        let mut next = vec![[n as u32; 26]; n + 1];
        for i in (0..n).rev() {
            // isto što i jedno mesto dalje, osim za slovo koje stoji baš tu
            next[i] = next[i + 1];
            next[i][usize::from(t[i] - b'a')] = i as u32;
        }
        next
    }

    /// Jedno pitanje: za svako slovo jedno čitanje, ma koliko t bio dug.
    fn contains(next: &[[u32; 26]], s: &[u8]) -> bool {
        let none = next.len() - 1;
        let mut from = 0;
        for letter in s {
            let place = next[from][usize::from(letter - b'a')] as usize;
            if place == none {
                return false;
            }
            // to mesto je potrošeno, traži se od sledećeg
            from = place + 1;
        }
        true
    }

    contains(&prepare(t.as_bytes()), s.as_bytes())
}
