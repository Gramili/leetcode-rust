/// Do koliko kg, i cena u dinarima.
const PRICES: &[(u32, u32)] = &[(2, 300), (10, 700), (20, 1100)];

// Izračuna je prevodilac. U programu od nje ne ostane ništa.
const _: () = assert!(rising(PRICES), "granice moraju da rastu");

/// Da li je svaka granica veća od prethodne.
const fn rising(rows: &[(u32, u32)]) -> bool {
    let mut i = 1;
    // U const fn ne može for, pa se broji ručno.
    while i < rows.len() {
        if rows[i - 1].0 >= rows[i].0 {
            return false;
        }
        i += 1;
    }
    true
}

/// Cena za paket: prvi red u koji paket staje.
pub fn price(kg: u32) -> Option<u32> {
    let row = PRICES.iter().find(|(limit, _)| kg <= *limit)?;
    Some(row.1)
}
