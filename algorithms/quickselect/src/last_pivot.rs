//! Quickselect sa poslednjim članom kao pivotom, bez ikakve zaštite.
//! U proseku O(n), a O(n²) na uređenom nizu i na jednakim vrednostima.

/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.
pub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {
    assert!(k < v.len(), "mesto {k} ne postoji");
    loop {
        let border = partition(v);
        if k == border {
            // Pivot je na konačnom mestu, a to je baš traženo.
            return v[border];
        }
        if k < border {
            v = &mut v[..border];
        } else {
            // Levi i pivot otpadaju, pa se i mesto pomera za njih.
            v = &mut v[border + 1..];
            k -= border + 1;
        }
    }
}

/// Deli oko poslednjeg člana i vraća njegovo konačno mesto.
fn partition<T: Ord + Copy>(v: &mut [T]) -> usize {
    let last = v.len() - 1;
    let pivot = v[last];
    let mut border = 0;
    for i in 0..last {
        if v[i] < pivot {
            v.swap(border, i);
            border += 1;
        }
    }
    v.swap(border, last);
    border
}
