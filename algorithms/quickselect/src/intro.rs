//! Jeftin pivot dok ide dobro, a medijana medijana posle loše podele.
//! O(n) za svaki ulaz, a na običnom ulazu skoro bez dodatnog posla.

/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.
pub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {
    assert!(k < v.len(), "mesto {k} ne postoji");
    let mut bad = false;
    while v.len() > 5 {
        // Skup pivot se plaća samo kad je jeftin upravo omanuo.
        let pivot = if bad {
            median_of_medians(v)
        } else {
            median_of_three(v)
        };
        let before = v.len();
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
        // Loša podela: ostalo je više od devet desetina.
        bad = v.len() * 10 > before * 9;
    }
    insert(v);
    v[k]
}

/// Srednji po veličini među prvim, srednjim i poslednjim.
fn median_of_three<T: Ord + Copy>(v: &[T]) -> T {
    let (a, b, c) = (v[0], v[v.len() / 2], v[v.len() - 1]);
    a.min(b).max(a.max(b).min(c))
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
