//! Unazad od princeze: koliko zdravlja treba na ulasku u polje.
//! Vreme O(m · n), jedan prolaz; memorija O(n).

pub fn calculate_minimum_hp(dungeon: Vec<Vec<i32>>) -> i32 {
    let cols = dungeon[0].len();
    // Koliko treba na ulasku u polja reda ispod. MAX: tamo se ne ide.
    let mut need = vec![i32::MAX; cols];
    // Posle princeze vitez mora da bude živ, dakle da ima bar 1. Ta
    // jedinica stoji ispod nje, kao da je i to polje.
    need[cols - 1] = 1;

    for row in dungeon.iter().rev() {
        // Desno od poslednje kolone se takođe ne ide.
        let mut right = i32::MAX;
        for (col, &value) in row.iter().enumerate().rev() {
            // Vitez bira smer koji traži manje.
            let next = right.min(need[col]);
            // Polje doda value, pa pre njega treba toliko manje. Ispod 1
            // se ne ide: višak sa kugle ne može da se pozajmi unapred.
            right = (next - value).max(1);
            need[col] = right;
        }
    }
    need[0]
}
