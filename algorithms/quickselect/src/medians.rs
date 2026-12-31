//! Izbor sa medijanom medijana: pivot je sigurno blizu sredine.
//! O(n) za svaki ulaz, ali uz više posla u svakom krugu.

/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.
pub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {
    assert!(k < v.len(), "mesto {k} ne postoji");
    while v.len() > 5 {
        let pivot = median_of_medians(v);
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
    insert(v);
    v[k]
}

fn median_of_medians<T: Ord + Copy>(v: &mut [T]) -> T {
    let mut groups = 0;
    for start in (0..v.len()).step_by(5) {
        let end = (start + 5).min(v.len());
        insert(&mut v[start..end]);
        // Srednji iz grupe ide na početak niza, kod ostalih srednjih.
        v.swap(groups, start + (end - start) / 2);
        groups += 1;
    }
    // Isti postupak, na pet puta kraćem nizu.
    select(&mut v[..groups], groups / 2)
}

/// Obično umetanje; ovde uređuje najviše pet članova.
fn insert<T: Ord + Copy>(v: &mut [T]) {
    for i in 1..v.len() {
        let x = v[i];
        let mut hole = i;
        while hole > 0 && v[hole - 1] > x {
            v[hole] = v[hole - 1];
            hole -= 1;
        }
        v[hole] = x;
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
