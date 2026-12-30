//! Rekurzija po definiciji: svaki prvi pokušaj, i gori od dva nastavka.

/// Isti delovi se računaju iznova, pa vreme raste kao 3 na n.
pub fn get_money_amount(n: i32) -> i32 {
    fn worst(low: i32, high: i32) -> i32 {
        // Jedan broj je poznat i bez pitanja, a u praznom delu ga i nema.
        if low >= high {
            return 0;
        }
        let mut best = i32::MAX;
        for x in low..=high {
            // Koji nastavak sledi ne bira onaj ko pogađa: računa se gori.
            let rest = worst(low, x - 1).max(worst(x + 1, high));
            best = best.min(x + rest);
        }
        best
    }

    worst(1, n)
}
