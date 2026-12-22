//! HashMap u jednom prolazu: traži dopunu među već viđenima, pa upiši sebe.
//! Vreme O(n) u proseku, dodatna memorija O(n). Ovo je izabrano rešenje.

use std::collections::HashMap;

pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {
    // Mapa "broj -> njegov indeks", ali samo za brojeve koje smo već prošli.
    // Mesto tražimo unapred da mapa ne bi morala da raste usput.
    let mut seen = HashMap::with_capacity(nums.len());

    // enumerate daje i indeks i vrednost; &x odmah kopira broj iz reference.
    for (i, &x) in nums.iter().enumerate() {
        // Jedini broj koji sa x daje target.
        let need = target - x;

        // Prvo tražimo, pa tek onda upisujemo. U mapi su zato samo brojevi
        // levo od i, pa x nikad ne može da nađe samog sebe.
        if let Some(&j) = seen.get(&need) {
            // Dopuna je viđena ranije, na indeksu j, pa je j < i.
            return vec![j as i32, i as i32];
        }

        // Dopune još nema. Zapamti x, jer možda baš on treba nekom
        // broju koji tek dolazi.
        seen.insert(x, i);
    }

    // Nema para; po uslovima zadatka se ovde ne stiže.
    vec![]
}
