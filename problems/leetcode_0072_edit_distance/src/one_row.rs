//! Tabela početaka, od koje se čuva samo jedan red.
//! Vreme O(m · n), memorija O(n).

pub fn min_distance(word1: String, word2: String) -> i32 {
    let target = word2.as_bytes();

    // row[j]: izmene od dosad pročitanog dela prve reči do prvih j slova
    // druge. Na početku je pročitano ništa, pa se svih j slova dodaje.
    let mut row: Vec<i32> = (0..=target.len() as i32).collect();

    for (i, x) in word1.bytes().enumerate() {
        // Polje gore levo, iz prethodnog reda.
        let mut corner = row[0];
        // Do praznog teksta vodi samo brisanje svih i + 1 slova.
        row[0] = i as i32 + 1;

        for (j, &y) in target.iter().enumerate() {
            // Sačuvaj gornje polje pre nego što se prepiše.
            let above = row[j + 1];
            // Ista slova se uparuju besplatno, a različita uz zamenu.
            let pair = corner + i32::from(x != y);
            // Brisanje dolazi odozgo, a dodavanje sleva.
            row[j + 1] = pair.min(above.min(row[j]) + 1);
            corner = above;
        }
    }

    row[target.len()]
}
