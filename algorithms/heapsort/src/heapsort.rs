//! Heapsort, gomila se pravi odozdo: od poslednjeg roditelja ka vrhu.
//! Vreme O(n log n) za svaki ulaz, memorija O(1); pravljenje gomile je O(n).

pub fn sort<T: Ord>(v: &mut [T]) {
    build_heap(v);
    // Uređeni deo raste s kraja: od end nadesno je sve gotovo.
    for end in (1..v.len()).rev() {
        // Najveći je na vrhu. Ide na kraj gomile, a poslednji na vrh.
        v.swap(0, end);
        // Samo je novi vrh sporan; gomila je kraća za jedan element.
        sift_down(&mut v[..end], 0);
    }
}

/// Pravi gomilu: nijedan roditelj nije manji od svoje dece.
pub fn build_heap<T: Ord>(v: &mut [T]) {
    // Od len / 2 nadalje su listovi. Svaki je već gomila od jednog.
    for i in (0..v.len() / 2).rev() {
        sift_down(v, i);
    }
}

/// Spušta element dok je neko dete veće od njega.
fn sift_down<T: Ord>(v: &mut [T], mut i: usize) {
    loop {
        // Deca su na 2i + 1 i 2i + 2. Bez levog nema ni desnog.
        let mut child = 2 * i + 1;
        if child >= v.len() {
            break;
        }
        // Od dva deteta gledamo veće, jer samo ono sme da dođe gore.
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
