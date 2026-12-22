//! Podeli zgrade na dve polovine, nađi obris svake, pa ih spoji.

/// Vreme O(n log n), dodatna memorija O(n).
pub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    type Outline = Vec<(i32, i32)>;

    fn outline_of(buildings: &[Vec<i32>]) -> Outline {
        if let [b] = buildings {
            // Jedna zgrada: skok na njenu visinu, pa pad na tlo.
            return vec![(b[0], b[2]), (b[1], 0)];
        }
        let (a, b) = buildings.split_at(buildings.len() / 2);
        merge(&outline_of(a), &outline_of(b))
    }

    fn merge(a: &[(i32, i32)], b: &[(i32, i32)]) -> Outline {
        let mut merged = Outline::with_capacity(a.len() + b.len());
        let (mut i, mut j) = (0, 0);
        // Visina svakog obrisa levo od prve neobrađene tačke.
        let (mut height_a, mut height_b) = (0, 0);
        while i < a.len() || j < b.len() {
            // Sledeće mesto na kom se bar jedan obris menja.
            let at_a = a.get(i).map(|p| p.0);
            let at_b = b.get(j).map(|p| p.0);
            let x = match (at_a, at_b) {
                (Some(p), Some(q)) => p.min(q),
                (p, q) => p.or(q).unwrap(),
            };
            // Na istom mestu mogu da se promene oba.
            if at_a == Some(x) {
                height_a = a[i].1;
                i += 1;
            }
            if at_b == Some(x) {
                height_b = b[j].1;
                j += 1;
            }
            let height = height_a.max(height_b);
            if merged.last().map_or(0, |p| p.1) != height {
                merged.push((x, height));
            }
        }
        merged
    }

    let outline = outline_of(&buildings);
    outline.into_iter().map(|(x, h)| vec![x, h]).collect()
}
