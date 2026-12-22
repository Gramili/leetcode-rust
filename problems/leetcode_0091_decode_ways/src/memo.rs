//! Rekurzija sa pamćenjem: svaki ostatak teksta se reši jednom.
//! Vreme O(n), memorija O(n).

pub fn num_decodings(s: String) -> i32 {
    /// Na koliko načina se čita tekst od mesta `at` do kraja.
    fn ways(digits: &[u8], at: usize, known: &mut [Option<i32>]) -> i32 {
        if at == digits.len() {
            return 1; // ništa više nije ostalo
        }
        if digits[at] == b'0' {
            return 0; // slovo ne počinje nulom
        }
        // Option razlikuje "nije računato" od odgovora 0. Nula je ovde
        // običan odgovor, pa ne može da posluži kao oznaka.
        if let Some(count) = known[at] {
            return count;
        }

        // Prva mogućnost: jedna cifra.
        let mut count = ways(digits, at + 1, known);
        // Druga mogućnost: dve cifre, ako postoje i daju najviše 26.
        if let Some(&next) = digits.get(at + 1) {
            let pair = (digits[at] - b'0') * 10 + (next - b'0');
            if pair <= 26 {
                count = count.wrapping_add(ways(digits, at + 2, known));
            }
        }

        // Upis pre povratka, da sledeći ko pita dobije gotov broj.
        known[at] = Some(count);
        count
    }

    let mut known = vec![None; s.len()];
    ways(s.as_bytes(), 0, &mut known)
}
