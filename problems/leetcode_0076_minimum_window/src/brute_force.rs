//! Gruba sila: od svakog mesta čitaj udesno dok se ne skupe sva slova.
//! Vreme O(n²), dodatna memorija O(k), gde je k broj različitih znakova.

pub fn min_window(s: String, t: String) -> String {
    let text = s.as_bytes();

    // Koliko se kog slova traži. Slova su ASCII, pa je kod slova indeks.
    let mut need = [0; 128];
    for c in t.bytes() {
        need[usize::from(c)] += 1;
    }

    // Najkraći do sada nađen deo, kao početak i kraj (kraj nije uključen).
    let mut best: Option<(usize, usize)> = None;

    for start in 0..text.len() {
        // Svaki početak broji od nule, pa dobija svoju kopiju tabele.
        let mut balance = need;
        let mut missing = t.len();

        for (end, &c) in text.iter().enumerate().skip(start) {
            let count = &mut balance[usize::from(c)];
            // Samo slovo koje još nedostaje smanjuje ukupan manjak.
            if *count > 0 {
                missing -= 1;
            }
            *count -= 1;

            if missing == 0 {
                // Dalje od ovog kraja deo može samo da bude duži.
                if best.is_none_or(|(a, b)| end + 1 - start < b - a) {
                    best = Some((start, end + 1));
                }
                break;
            }
        }
    }

    // Ako nijedan deo nema sva slova, traži se prazan tekst.
    best.map_or(String::new(), |(a, b)| s[a..b].to_string())
}
