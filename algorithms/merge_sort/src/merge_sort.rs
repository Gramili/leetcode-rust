//! Sortiranje spajanjem: podeli na pola, sortiraj polovine, pa ih spoji.
//! Vreme O(n log n) u svakom slučaju, memorija O(n), stabilno.

pub fn sort(v: &mut [i64]) {
    // Jedan pomoćni niz za sva spajanja, umesto novog na svakom nivou.
    let mut scratch = vec![0; v.len()];
    sort_part(v, &mut scratch);
}

fn sort_part(v: &mut [i64], scratch: &mut [i64]) {
    let n = v.len();
    // Jedan element je već sortiran; tu se deljenje završava.
    if n <= 1 {
        return;
    }
    let mid = n / 2;
    sort_part(&mut v[..mid], scratch);
    sort_part(&mut v[mid..], scratch);

    // Obe polovine su sada sortirane. Najmanji preostali element je zato
    // uvek na početku jedne od njih: i čita levu, a j desnu.
    let (mut i, mut j) = (0, mid);
    for slot in &mut scratch[..n] {
        // Uzimamo levi ako je desna polovina prazna, ili ako levi nije
        // veći. Kod jednakih prednost ima levi, pa je redosled očuvan.
        if j == n || (i < mid && v[i] <= v[j]) {
            *slot = v[i];
            i += 1;
        } else {
            *slot = v[j];
            j += 1;
        }
    }
    // Spojeni deo se vraća na svoje mesto u nizu.
    v.copy_from_slice(&scratch[..n]);
}
