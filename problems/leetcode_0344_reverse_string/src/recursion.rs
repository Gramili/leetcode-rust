//! Rekurzija: zameni krajeve, a sredinu prepusti sledećem pozivu.

/// Drugog niza nema, ali svaki započet poziv čeka na stack-u.
pub fn reverse_string(s: &mut Vec<char>) {
    fn reverse(part: &mut [char]) {
        // Obrazac se poklapa samo kad deo ima bar dva znaka. Prazan deo
        // i srednji znak ovde ne prođu, i tu se spuštanje završava.
        if let [first, middle @ .., last] = part {
            std::mem::swap(first, last);
            // Ostaje isti zadatak, samo za dva znaka kraći.
            reverse(middle);
        }
    }

    reverse(s);
}
