//! Gruba sila: 1, 2, 3... dok kvadrat ne pređe x.
//! Vreme O(√n), dodatna memorija O(1).

pub fn my_sqrt(x: i32) -> i32 {
    // Za najveći i32 je koren 46340, a kvadrat sledećeg broja više ne
    // staje u i32. Zato se računa u i64.
    let x = i64::from(x);
    let mut root = 0;

    // Pita se za sledeći broj, a ne za trenutni. Tako root uvek ostaje
    // najveći za koji je već potvrđeno da njegov kvadrat nije veći od x.
    while (root + 1) * (root + 1) <= x {
        root += 1;
    }

    // Najviše 46340, pa pretvaranje nazad ništa ne gubi.
    root as i32
}
