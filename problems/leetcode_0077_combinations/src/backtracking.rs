//! Vraćanje unazad: biraj brojeve rastuće i ne kreći ako ih nema dovoljno.
//! Vreme O(k · K), dodatna memorija O(k); K je broj kombinacija.

pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {
    /// Dopunjava `chosen` brojevima do `n`, dok ih ne bude `k`.
    fn extend(
        // Najmanji broj koji još sme da se uzme.
        from: i32,
        n: i32,
        k: i32,
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        // Koliko brojeva još nedostaje.
        let need = k - chosen.len() as i32;
        if need == 0 {
            // U rezultat ide kopija, jer se `chosen` odmah zatim menja.
            found.push(chosen.clone());
            return;
        }
        // Odsecanje je u gornjoj granici. Posle broja x mora da ostane još
        // need - 1 većih, pa x sme da bude najviše n - need + 1.
        for x in from..=n - need + 1 {
            chosen.push(x);
            // Sledeći broj je veći od x, pa isti izbor ne može da se
            // pojavi još jednom, u drugom redosledu.
            extend(x + 1, n, k, chosen, found);
            // Skini x, da na isto mesto može da dođe sledeći.
            chosen.pop();
        }
    }

    // Broj kombinacija „n nad k“, da se mesto zauzme jednom, unapred.
    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));
    let mut found = Vec::with_capacity(count as usize);
    let mut chosen = Vec::with_capacity(k as usize);
    extend(1, n, k, &mut chosen, &mut found);
    found
}
