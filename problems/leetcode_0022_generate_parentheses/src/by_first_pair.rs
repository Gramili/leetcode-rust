//! Rastavljanje po prvom paru: svaki zapis je `(A)B`, a A i B su kraći.
//! Vreme O(n · Cₙ), dodatna memorija O(n · Cₙ).

pub fn generate_parenthesis(n: i32) -> Vec<String> {
    // by_count[k] su svi ispravni zapisi sa k parova. Nula parova može da se
    // napiše na tačno jedan način: prazan tekst.
    let mut by_count = vec![vec![String::new()]];

    for pairs in 1..=n as usize {
        let mut current = Vec::new();

        // Jedan par je onaj prvi. Ostalih pairs - 1 se dele: deo stoji
        // unutar njega, a ostatak iza njega.
        for inside in 0..pairs {
            let behind = pairs - 1 - inside;
            for a in &by_count[inside] {
                for b in &by_count[behind] {
                    // Svaki sadržaj ide sa svakim nastavkom.
                    current.push(["(", a, ")", b].concat());
                }
            }
        }

        by_count.push(current);
    }

    // Poslednji spisak je odgovor, a kraći više nisu potrebni.
    by_count.pop().unwrap()
}
