//! Širenje iz centra uz jedan red rezova: svaki palindrom [l, r] koji se
//! nađe širenjem odmah popravi cuts[r + 1] preko cuts[l] + 1.
//! Vreme O(n²), dodatna memorija O(n). Ovo je izabrano rešenje.

pub fn min_cut(s: String) -> i32 {
    // Širi palindrom sa krajevima l i r, oba uključena, dok su jednaki.
    // Svaki nađen palindrom je kandidat za poslednji deo prefiksa.
    fn expand(bytes: &[u8], cuts: &mut [i32], mut l: usize, mut r: usize) {
        while r < bytes.len() && bytes[l] == bytes[r] {
            // Prvih r + 1 slova: najbolja podela prvih l, pa ovaj deo.
            cuts[r + 1] = cuts[r + 1].min(cuts[l] + 1);
            if l == 0 {
                break;
            }
            l -= 1;
            r += 1;
        }
    }

    let bytes = s.as_bytes();
    let n = bytes.len();
    // cuts[k]: najmanje rezova za prvih k slova. Najgore je k - 1, svako
    // slovo posebno. cuts[0] = -1 je dogovor: palindrom od samog početka
    // tada daje -1 + 1 = 0 rezova.
    let mut cuts: Vec<i32> = (-1..n as i32).collect();

    for center in 0..n {
        // Neparna dužina: sredina je slovo. Parna: razmak posle njega.
        expand(bytes, &mut cuts, center, center);
        expand(bytes, &mut cuts, center, center + 1);
    }
    cuts[n]
}
