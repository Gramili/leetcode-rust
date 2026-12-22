//! Deljenje kaže koliki je svaki razmak, a ostatak koliko ih je širih.
//! Vreme O(k · n), dodatna memorija O(k), bez rezultata.

pub fn full_justify(words: Vec<String>, max_width: i32) -> Vec<String> {
    let width = max_width as usize;
    // Praznina bilo koje dužine je isečak ovog teksta. Dodaje se odjednom,
    // a ne razmak po razmak.
    let blank = " ".repeat(width);
    let mut lines = Vec::new();
    let mut rest = &words[..];

    while !rest.is_empty() {
        // letters je zbir dužina bez razmaka. Za k-tu reč treba još bar
        // k razmaka, po jedan ispred svake osim prve.
        let (mut letters, mut count) = (0, 0);
        while count < rest.len() && letters + rest[count].len() + count <= width {
            letters += rest[count].len();
            count += 1;
        }

        // Reči ovog reda i sve posle njih. Zadatak garantuje da svaka
        // reč staje u red, pa je count bar 1 i petlja napreduje.
        let (line, later) = rest.split_at(count);
        rest = later;

        // Poslednji red i red sa jednom reči idu uz levu ivicu: razmaci
        // su po jedan, a proširenih nema.
        let gaps = count - 1;
        let (space, wider) = if rest.is_empty() || gaps == 0 {
            (1, 0)
        } else {
            let spaces = width - letters;
            (spaces / gaps, spaces % gaps)
        };

        // Krajnja dužina je poznata, pa se memorija zauzima jednom.
        let mut text = String::with_capacity(width);
        for (i, word) in line.iter().enumerate() {
            if i > 0 {
                // Praznina pre i-te reči; prvih wider ih je šire za jedan.
                let size = space + usize::from(i <= wider);
                text.push_str(&blank[..size]);
            }
            text.push_str(word);
        }
        // Dopuna do širine. Kod poravnatih redova ovde nema šta da se doda.
        text.push_str(&blank[text.len()..]);
        lines.push(text);
    }
    lines
}
