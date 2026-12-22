//! Širenje iz centra: kreni od svake sredine i širi dok su krajevi
//! jednaki. Vreme O(n²), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn longest_palindrome(s: String) -> String {
    // Širi palindrom [l, r) u tekstu t dok može. Desna granica se ne
    // računa, pa l == r znači prazan deo: to je sredina između dva slova.
    fn expand(t: &[u8], mut l: usize, mut r: usize) -> (usize, usize) {
        // Prva dva uslova čuvaju ivice, treći poredi sledeći par.
        while l > 0 && r < t.len() && t[l - 1] == t[r] {
            l -= 1;
            r += 1;
        }
        (l, r)
    }

    let bytes = s.as_bytes();
    let (mut best_left, mut best_right) = (0, 0);

    for i in 0..bytes.len() {
        // Neparna dužina: sredina je slovo i.
        // Parna dužina: sredina je između slova i - 1 i slova i.
        for (from, to) in [(i, i + 1), (i, i)] {
            let (left, right) = expand(bytes, from, to);
            // Strogo veće, pa od jednako dugih ostaje prvi nađeni.
            if right - left > best_right - best_left {
                (best_left, best_right) = (left, right);
            }
        }
    }

    // Tekst se kopira samo jednom, na samom kraju.
    s[best_left..best_right].to_string()
}
