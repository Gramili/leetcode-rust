//! Klizni prozor: desni kraj skuplja slova, a levi odbacuje višak.
//! Vreme O(n), dodatna memorija O(k).

pub fn min_window(s: String, t: String) -> String {
    let text = s.as_bytes();

    // balance[c] > 0: toliko slova c još nedostaje u prozoru.
    // balance[c] < 0: toliko ih je viška, ili se c uopšte ne traži.
    let mut balance = [0; 128];
    for c in t.bytes() {
        balance[usize::from(c)] += 1;
    }

    // Zbir svih manjkova. Jedan broj umesto poređenja cele tabele.
    let mut missing = t.len();
    let mut best: Option<(usize, usize)> = None;
    let mut left = 0;

    for (right, &c) in text.iter().enumerate() {
        // Slovo ulazi zdesna. Manjak se smanjuje samo ako je falilo.
        let count = &mut balance[usize::from(c)];
        if *count > 0 {
            missing -= 1;
        }
        *count -= 1;

        // Dok nešto nedostaje, levi kraj nema šta da traži.
        if missing > 0 {
            continue;
        }

        // Odbacuj sleva sve čega ima viška. Petlja staje na slovu kog je
        // tačno dovoljno, pa prozor ostaje potpun.
        while balance[usize::from(text[left])] < 0 {
            balance[usize::from(text[left])] += 1;
            left += 1;
        }

        // Ovo je najkraći potpun deo koji se završava na mestu right.
        if best.is_none_or(|(a, b)| right + 1 - left < b - a) {
            best = Some((left, right + 1));
        }
    }

    best.map_or(String::new(), |(a, b)| s[a..b].to_string())
}
