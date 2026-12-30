//! Pretraga po zbiru: nađi granicu prebrojavanjem, pa pokupi parove do nje.

pub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {
    let k = (k as usize).min(nums1.len() * nums2.len());
    // od svakog niza je dovoljno prvih k brojeva
    let rows = &nums1[..k.min(nums1.len())];
    let columns = &nums2[..k.min(nums2.len())];
    let sum = |a: i32, b: i32| i64::from(a) + i64::from(b);

    // Traženi zbir je između low i high; oba su uvek zbirovi nekog para.
    let mut low = sum(rows[0], columns[0]);
    let mut high = sum(rows[rows.len() - 1], columns[columns.len() - 1]);
    while low < high {
        let middle = low + (high - low) / 2;
        // koliko parova ima zbir do middle, i koji su zbirovi oko njega
        let (mut width, mut total) = (columns.len(), 0);
        let (mut below, mut above) = (low, high);
        for &a in rows {
            // širina se kroz redove samo smanjuje
            while width > 0 && sum(a, columns[width - 1]) > middle {
                above = above.min(sum(a, columns[width - 1]));
                width -= 1;
            }
            if width == 0 {
                break; // ni u jednom redu ispod nema zbira do middle
            }
            below = below.max(sum(a, columns[width - 1]));
            total += width;
        }
        if total >= k {
            high = below;
        } else {
            low = above;
        }
    }

    // ispod granice je manje od k parova, i svi ulaze
    let (mut chosen, mut on_border) = (Vec::with_capacity(k), Vec::new());
    for &a in rows {
        let below = columns.partition_point(|&b| sum(a, b) < low);
        chosen.extend(columns[..below].iter().map(|&b| (sum(a, b), a, b)));
        let equal = columns[below..].iter().take_while(|&&b| sum(a, b) == low);
        // na samoj granici ih ume da bude i previše
        let room = k - on_border.len();
        on_border.extend(equal.take(room).map(|&b| (low, a, b)));
    }
    chosen.sort_unstable();
    let rest = k - chosen.len();
    chosen.extend(on_border.into_iter().take(rest));
    chosen.into_iter().map(|(_, a, b)| vec![a, b]).collect()
}
