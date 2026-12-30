//! Pretraga po odgovoru: pogodi poluprečnik i proveri da li je dovoljan.

/// Polovi raspon mogućih poluprečnika, a ne niz.
pub fn find_radius(mut houses: Vec<i32>, mut heaters: Vec<i32>) -> i32 {
    houses.sort_unstable();
    heaters.sort_unstable();
    // Da li svaka kuća ima grejalicu na najviše `radius`? Jedan prolaz.
    let enough = |radius: i32| {
        let mut at = 0;
        houses.iter().all(|&house| {
            // ova grejalica ne dobacuje do kuće, pa ni do sledećih
            while at < heaters.len() && heaters[at] < house - radius {
                at += 1;
            }
            // prva koja nije predaleko levo; ne sme ni predaleko desno
            at < heaters.len() && heaters[at] <= house + radius
        })
    };
    // Odgovor je uvek između ove dve vrednosti, uključujući i njih.
    let (mut low, mut high) = (0, 1_000_000_000);
    while low < high {
        let middle = low + (high - low) / 2;
        if enough(middle) {
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    low
}
