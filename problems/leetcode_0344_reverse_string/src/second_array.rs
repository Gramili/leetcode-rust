//! Obrnuta kopija u drugom nizu, pa prepisivanje nazad.

/// Vreme O(n), ali i O(n) dodatne memorije, a zadatak je zabranjuje.
pub fn reverse_string(s: &mut Vec<char>) {
    // Drugi niz nastaje čitanjem prvog od kraja ka početku.
    let reversed: Vec<char> = s.iter().rev().copied().collect();
    // Zadatak gleda u dati niz, pa rezultat mora da se vrati u njega.
    s.copy_from_slice(&reversed);
}
