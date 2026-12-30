//! Skok pravo na sledeće traženo slovo, a krug se traži reč po reč s2.

/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.
pub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {
    /// Za slovo kog nema nigde u s1.
    const NONE: u8 = u8::MAX;
    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());
    let len = s1.len();
    // row[x]: mesto odmah iza prvog slova x; posle kraja reči je opet 0
    let mut row = [NONE; 32];
    for p in (0..len).rev() {
        row[usize::from(s1[p] - b'a')] = ((p + 1) % len) as u8;
    }
    if s2.iter().any(|x| row[usize::from(x - b'a')] == NONE) {
        return 0;
    }
    // after[p]: isti takav red, ali gledano od mesta p u krug
    let mut after = vec![row; len];
    for p in (0..len).rev() {
        row[usize::from(s1[p] - b'a')] = ((p + 1) % len) as u8;
        after[p] = row;
    }

    let budget = n1 as usize * len;
    // spent[w]: koliko je slova dugog teksta potrošeno za w reči s2
    let mut spent = Vec::with_capacity(len + 1);
    spent.push(0);
    // za svako mesto u s1: koja je reč s2 prva počela odatle
    let mut seen = vec![None; len];
    let (mut place, mut copies) = (0, 0);
    let words = loop {
        let word = spent.len() - 1;
        if spent[word] > budget {
            // poslednja reč više nije stala
            break word - 1;
        }
        if let Some(first) = seen[place] {
            // Isto mesto u s1: odavde svaki krug košta isto.
            let cost = spent[word] - spent[first];
            let left = budget - spent[word];
            let whole = left / cost * (word - first);
            // koliko reči sa početka kruga staje u ono što preostane
            let fits = |s: &usize| s - spent[first] <= left % cost;
            let more = spent[first..].partition_point(fits) - 1;
            break word + whole + more;
        }
        seen[place] = Some(word);
        // jedna reč s2: za svako slovo jedan skok
        for &x in s2 {
            let next = usize::from(after[place][usize::from(x - b'a')]);
            // skok unazad ili u mestu znači da je počela nova kopija
            copies += usize::from(next <= place);
            place = next;
        }
        spent.push(copies * len + place);
    };
    (words / n2 as usize) as i32
}
