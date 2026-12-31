//! Umetanje zamenom suseda: element se spušta ulevo, zamenu po zamenu.
//! Vreme O(n + inverzije), a to je O(n²) kad je niz obrnut.

pub fn sort<T: Ord>(v: &mut [T]) {
    // Levo od i je uređen deo; na početku je to samo prvi element.
    for i in 1..v.len() {
        let mut at = i;
        // Strogo veći: pored jednakog se staje, pa redosled ostaje.
        while at > 0 && v[at - 1] > v[at] {
            // Par suseda dolazi u red, i ništa drugo se ne menja.
            v.swap(at - 1, at);
            at -= 1;
        }
    }
}
