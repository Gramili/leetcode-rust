//! Dva bacanja su polje tabele 7 × 7. Uzima se prvih 40, a ostalih 9 ne.

/// U proseku 2 · 49/40 = 2,45 poziva.
pub fn rand10(mut rand7: impl FnMut() -> i32) -> i32 {
    loop {
        // Prvo bacanje bira red, drugo mesto u redu: 0 do 48, i svaki
        // broj dolazi iz tačno jednog para.
        let cell = (rand7() - 1) * 7 + rand7() - 1;
        // Prvih 40 se deli na deset grupa po četiri.
        if cell < 40 {
            return cell % 10 + 1;
        }
        // Ostalih 9 ne može na deset jednakih delova: baca se iz početka.
    }
}
