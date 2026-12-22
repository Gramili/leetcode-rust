//! Prozor samo kroz mesta na kojima stoji neko traženo slovo.
//! Vreme O(n), dodatna memorija O(n).

pub fn min_window(s: String, t: String) -> String {
    let mut balance = [0; 128];
    for c in t.bytes() {
        balance[usize::from(c)] += 1;
    }

    // Ostala slova ne utiču na to da li je deo potpun, samo ga produžavaju.
    // Zato pamtimo mesta na kojima je traženo slovo, a ostala preskačemo.
    let spots: Vec<(usize, u8)> = s
        .bytes()
        .enumerate()
        .filter(|&(_, c)| balance[usize::from(c)] > 0)
        .collect();

    let mut missing = t.len();
    let mut best: Option<(usize, usize)> = None;
    // Levi kraj je sada redni broj u spisku mesta, a ne mesto u tekstu.
    let mut left = 0;

    for &(right, c) in &spots {
        let count = &mut balance[usize::from(c)];
        if *count > 0 {
            missing -= 1;
        }
        *count -= 1;
        if missing > 0 {
            continue;
        }

        // Višak se odbacuje skokom sa jednog traženog slova na sledeće.
        while balance[usize::from(spots[left].1)] < 0 {
            balance[usize::from(spots[left].1)] += 1;
            left += 1;
        }

        // Dužina se računa iz pravih mesta u tekstu.
        let start = spots[left].0;
        if best.is_none_or(|(a, b)| right + 1 - start < b - a) {
            best = Some((start, right + 1));
        }
    }

    best.map_or(String::new(), |(a, b)| s[a..b].to_string())
}
