//! Susedni parovi: svaka dva suseda iz nums moraju negde da budu susedi i
//! u nekom nizu. Vreme O(n + L); memorija O(n).

pub fn sequence_reconstruction(nums: Vec<i32>, sequences: Vec<Vec<i32>>) -> bool {
    // Za svaki broj: njegovo mesto u nums, od 1, i da li ga neki niz već
    // drži odmah iza njegovog prethodnika.
    let mut spots = vec![(0, false); nums.len() + 1];
    for (place, &x) in (1..).zip(&nums) {
        spots[x as usize].0 = place;
    }
    // koliko brojeva još niko ne drži
    let mut missing = nums.len();
    for seq in &sequences {
        // Mesto 0 je zamišljen početak, isti za nums i za svaki niz. Zato
        // je i prvi broj iz nums nečiji sused, i nema posebnog slučaja.
        let mut before = 0;
        for &x in seq {
            let (here, held) = &mut spots[x as usize];
            // korak ulevo: ovaj niz i nums se ne slažu
            if *here <= before {
                return false;
            }
            // isti par ume da se ponovi, a sme da se računa samo jednom
            if *here == before + 1 && !*held {
                *held = true;
                missing -= 1;
            }
            before = *here;
        }
    }
    missing == 0
}
