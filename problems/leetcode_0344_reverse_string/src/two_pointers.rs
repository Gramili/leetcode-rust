//! Dva pokazivača: krajevi menjaju mesta i približavaju se sredini.

/// Vreme O(n), dodatna memorija O(1).
pub fn reverse_string(s: &mut Vec<char>) {
    // Deo koji još nije obrnut. Na početku je to ceo niz.
    let mut rest = s.as_mut_slice();
    // first i last su dva pokazivača. Kad u delu ostane jedan znak ili
    // nijedan, obrazac se ne poklapa, i petlja staje.
    while let [first, middle @ .., last] = rest {
        std::mem::swap(first, last);
        // Oba kraja su na svom mestu, pa se više ne gledaju.
        rest = middle;
    }
}
