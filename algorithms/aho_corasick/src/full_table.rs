//! Isti automat, sa svim prelazima izračunatim unapred: jedno slovo je
//! jedno čitanje tabele. Vreme O(M · A + n + broj pogodaka), gde je A broj
//! različitih slova u rečima; dodatna memorija O(M · A).

pub fn find_all(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    // Red tabele je jedno stanje. Na mestu 0 piše prva cela reč koja se tu
    // završava, mesto 1 je za slova kojih u rečima nema, a dalje ide po
    // jedno mesto za svako različito slovo iz reči.
    let mut column = [1; 256];
    let mut width = 2;
    for byte in words.iter().flat_map(|word| word.bytes()) {
        if column[usize::from(byte)] == 1 {
            column[usize::from(byte)] = width;
            width += 1;
        }
    }

    // Stanje se pamti kao početak svog reda, pa pri čitanju nema množenja.
    // Dok se stablo pravi, 0 znači da deteta nema.
    let mut table = vec![0_u32; width];
    let mut ends: Vec<Vec<usize>> = vec![Vec::new()];
    let filled = words.iter().enumerate().filter(|(_, w)| !w.is_empty());
    for (w, word) in filled {
        let mut at = 0;
        for byte in word.bytes() {
            let cell = at + column[usize::from(byte)];
            if table[cell] == 0 {
                table[cell] = table.len() as u32;
                table.resize(table.len() + width, 0);
                ends.push(Vec::new());
            }
            at = table[cell] as usize;
        }
        ends[at / width].push(w);
        table[at] = at as u32;
    }

    // Po dubini: gde deteta nema, prepiše se prelaz iz reda na koji vodi
    // promašaj. Taj red je plići, pa je već potpun.
    let mut fail = vec![0; ends.len()];
    let mut queue = vec![0];
    let mut done = 0;
    while done < queue.len() {
        let at = queue[done];
        done += 1;
        let back = fail[at / width];
        // Ako ovo nije cela reč, važi prva koja se završava u kraćem kraju.
        if table[at] == 0 {
            table[at] = table[back];
        }
        for cell in 2..width {
            let shorter = if at == 0 { 0 } else { table[back + cell] };
            let to = table[at + cell] as usize;
            if to == 0 {
                table[at + cell] = shorter;
            } else {
                fail[to / width] = shorter as usize;
                queue.push(to);
            }
        }
    }

    let mut found = Vec::new();
    let mut at = 0;
    for (i, byte) in text.bytes().enumerate() {
        // Nema petlje: svaki pad je već uračunat u tabelu.
        at = table[at + column[usize::from(byte)]] as usize;
        let mut hit = table[at] as usize;
        while hit != 0 {
            for &w in &ends[hit / width] {
                found.push((i + 1 - words[w].len(), w));
            }
            // Sledeća, kraća reč koja se završava na istom mestu.
            hit = table[fail[hit / width]] as usize;
        }
    }
    found
}
