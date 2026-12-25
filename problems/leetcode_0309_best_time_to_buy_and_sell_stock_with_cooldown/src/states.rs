//! Tri stanja na kraju dana: drži, upravo prodao, slobodan.

/// Pauza je posebno stanje: iz „upravo prodao“ se ne može u kupovinu.
pub fn max_profit(prices: Vec<i32>) -> i32 {
    // Prvi dan: kupljeno, kupljeno pa odmah prodato, ništa.
    let (mut hold, mut sold, mut free) = (-prices[0], 0, 0);
    for price in &prices[1..] {
        // Desna strana se cela izračuna iz jučerašnjih vrednosti.
        (hold, sold, free) = (
            // Akcija je tu od ranije, ili se kupuje posle pauze.
            hold.max(free - price),
            // Današnja prodaja; sutra odavde nema kupovine.
            hold + price,
            // Pauza je prošla, ili je i juče bio slobodan.
            free.max(sold),
        );
    }
    // Neprodata akcija na kraju ne vredi ništa.
    sold.max(free)
}
