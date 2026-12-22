//! Quicksort sa poslednjim elementom kao pivotom, bez ikakve zaštite.
//! U proseku O(n log n), a O(n²) na uređenom nizu i na jednakim vrednostima.

pub fn sort<T: Ord + Copy>(v: &mut [T]) {
    // Prazan deo ili jedan element: nema šta da se deli.
    if v.len() <= 1 {
        return;
    }
    let border = partition(v);
    // Pivot je na konačnom mestu, pa ga oba poziva izostavljaju.
    sort(&mut v[..border]);
    sort(&mut v[border + 1..]);
}

/// Deli oko poslednjeg elementa i vraća njegovo konačno mesto.
fn partition<T: Ord + Copy>(v: &mut [T]) -> usize {
    let last = v.len() - 1;
    let pivot = v[last];
    // Sve levo od granice je manje od pivota.
    let mut border = 0;
    for i in 0..last {
        if v[i] < pivot {
            // Manji ide levo, na prvo mesto posle ostalih manjih.
            v.swap(border, i);
            border += 1;
        }
    }
    // Na granici je prvi koji nije manji; on menja mesto sa pivotom.
    v.swap(border, last);
    border
}
