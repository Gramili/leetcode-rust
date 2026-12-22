//! Podela po korenu: prvi broj je koren, a ostatak se seče na manje i veće.
//! Vreme O(n²) u najgorem slučaju, dodatna memorija O(h).

pub fn verify_preorder(preorder: Vec<i32>) -> bool {
    /// Da li je ovaj deo niza preorder nekog stabla pretrage?
    fn valid(part: &[i32]) -> bool {
        // Prazan deo je prazno stablo, i ono je ispravno.
        let Some((&root, below)) = part.split_first() else {
            return true;
        };
        // Levo podstablo ide prvo, pa traje do prvog većeg od korena.
        let bigger = below.iter().position(|&x| x > root);
        // Ako većeg nema, sve pripada levoj strani, a desna je prazna.
        let (left, right) = below.split_at(bigger.unwrap_or(below.len()));

        // Levi deo je po načinu sečenja manji od korena, a desni se ne zna.
        right.iter().all(|&x| x > root) && valid(left) && valid(right)
    }

    valid(&preorder)
}
