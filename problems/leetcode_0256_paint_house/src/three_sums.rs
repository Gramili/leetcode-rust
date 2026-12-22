//! Tri zbira: po jedan najbolji za svaku boju poslednje kuće.

/// O svim ranijim kućama je dovoljno znati ova tri broja.
pub fn min_cost(costs: Vec<Vec<i32>>) -> i32 {
    let (mut red, mut blue, mut green) = (0, 0, 0);
    for house in &costs {
        // svaka kuća ima tačno tri cene, pa je ovo uvek ispunjeno
        if let [r, b, g] = house[..] {
            // cela desna strana se računa iz starih zbirova
            (red, blue, green) = (
                r + blue.min(green), // pre crvene sme plava ili zelena
                b + red.min(green),
                g + red.min(blue),
            );
        }
    }
    red.min(blue).min(green)
}
