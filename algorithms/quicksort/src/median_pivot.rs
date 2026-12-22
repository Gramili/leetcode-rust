//! Quicksort sa medijanom od tri kao pivotom; rekurzija ide u kraći deo.
//! Uređen niz je sada najlakši, ali jednake vrednosti i dalje daju O(n²).

pub fn sort<T: Ord + Copy>(mut v: &mut [T]) {
    while v.len() > 1 {
        let last = v.len() - 1;
        // Podela očekuje pivot na kraju, pa ga tamo premeštamo.
        v.swap(median_of_three(v), last);
        let border = partition(v);

        let (left, rest) = v.split_at_mut(border);
        // Prvi u ostatku je pivot, i on je već na svom mestu.
        let right = &mut rest[1..];
        // Kraći deo ide u rekurziju, a duži ostaje za sledeći krug
        // petlje. Tako je dubina najviše log n, i kad su podele loše.
        if left.len() < right.len() {
            sort(left);
            v = right;
        } else {
            sort(right);
            v = left;
        }
    }
}

/// Mesto srednjeg po veličini među prvim, srednjim i poslednjim.
fn median_of_three<T: Ord>(v: &[T]) -> usize {
    let (a, b, c) = (0, v.len() / 2, v.len() - 1);
    let (low, high) = if v[b] < v[a] { (b, a) } else { (a, b) };
    // Treći je ili ispod oba, ili između njih, ili iznad oba.
    if v[c] < v[low] {
        low
    } else if v[c] < v[high] {
        c
    } else {
        high
    }
}

/// Ista podela na dva dela kao u prvom rešenju.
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
