//! Quickselect sa nasumičnim pivotom i podelom na manje, jednake i veće.
//! U proseku O(n) za svaki raspored; O(n²) samo uz neverovatnu nesreću.

/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.
pub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {
    assert!(k < v.len(), "mesto {k} ne postoji");
    let mut seed = 7u32;
    loop {
        // Nasumično mesto: nijedan raspored nije unapred loš.
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        let pick = (u64::from(seed) * v.len() as u64) >> 32;
        let pivot = v[pick as usize];

        let less = partition(v, |x| *x < pivot);
        if k < less {
            v = &mut v[..less];
        } else {
            // Među ostalima prvo izdvoj sve jednake pivotu.
            let same = partition(&mut v[less..], |x| *x <= pivot);
            if k < less + same {
                return pivot;
            }
            v = &mut v[less + same..];
            k -= less + same;
        }
    }
}

/// Članove za koje važi `first` dovede napred i vrati koliko ih je.
fn partition<T: Copy>(v: &mut [T], first: impl Fn(&T) -> bool) -> usize {
    let mut border = 0;
    for i in 0..v.len() {
        // Zamena ide uvek, a granica se pomeri samo kad treba.
        // Bez grananja procesor nema šta da promaši.
        let goes = first(&v[i]);
        v.swap(border, i);
        border += usize::from(goes);
    }
    border
}
