//! Heapsort, gomila se pravi ubacivanjem jednog po jednog elementa.
//! Vreme O(n log n), memorija O(1); samo pravljenje gomile je O(n log n).

pub fn sort<T: Ord>(v: &mut [T]) {
    build_heap(v);
    // Drugi deo: najveći sa vrha ide na kraj, a gomila se smanji za jedan.
    for end in (1..v.len()).rev() {
        v.swap(0, end);
        sift_down(&mut v[..end], 0);
    }
}

/// Prvih i elemenata je već gomila; sledeći ulazi kao poslednji list.
pub fn build_heap<T: Ord>(v: &mut [T]) {
    for i in 1..v.len() {
        sift_up(v, i);
    }
}

/// Penje element dok je veći od roditelja.
fn sift_up<T: Ord>(v: &mut [T], mut i: usize) {
    while i > 0 {
        let parent = (i - 1) / 2;
        if v[i] <= v[parent] {
            break;
        }
        v.swap(i, parent);
        i = parent;
    }
}

/// Spušta element dok je neko dete veće od njega.
fn sift_down<T: Ord>(v: &mut [T], mut i: usize) {
    loop {
        let mut child = 2 * i + 1;
        // Bez levog deteta nema ni desnog: ovo je list.
        if child >= v.len() {
            break;
        }
        // Od dva deteta gledamo veće.
        if child + 1 < v.len() && v[child + 1] > v[child] {
            child += 1;
        }
        if v[child] <= v[i] {
            break;
        }
        v.swap(i, child);
        i = child;
    }
}
