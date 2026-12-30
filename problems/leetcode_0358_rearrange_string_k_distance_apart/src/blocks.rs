//! Najčešća slova određuju blokove, a ostala se dele po njima ukrug.

/// Mesto svakog slova se izračuna, pa se ništa ne bira usput.
pub fn rearrange_string(s: String, k: i32) -> String {
    let (n, k) = (s.len(), k as usize);
    let mut count = [0_usize; 26];
    for b in s.bytes() {
        count[(b - b'a') as usize] += 1;
    }
    let most = count.into_iter().max().unwrap_or(0);
    // koliko slova deli prvo mesto; ona čine i rep iza poslednjeg bloka
    let tops = count.iter().filter(|&&times| times == most).count();
    if most <= 1 || k <= 1 {
        // nema ponavljanja, ili smeju da budu i susedna
        return s;
    }
    let blocks = most - 1;
    // svaki blok mora da ima bar k mesta
    if blocks * k + tops > n {
        return String::new();
    }
    // sve osim repa se deli na jednake blokove; prvih `longer` ima još jedno
    let (size, longer) = ((n - tops) / blocks, (n - tops) % blocks);
    let mut answer = vec![b' '; n];
    let (mut block, mut start, mut offset) = (0, 0, 0);
    // prvo najčešća, pa ona kojih je za jedno manje, pa sva ostala
    for missing in 0..3 {
        // rep primaju samo najčešća, a ostala se posle bloka vraćaju
        let end = blocks + usize::from(missing == 0);
        for (letter, times) in (b'a'..).zip(count) {
            if times == 0 || (most - times).min(2) != missing {
                continue;
            }
            for _ in 0..times {
                answer[start + offset] = letter;
                // isto mesto u sledećem bloku
                start += size + usize::from(block < longer);
                block += 1;
                if block == end {
                    // opet od prvog bloka, jedno mesto dalje
                    (block, start) = (0, 0);
                    offset += 1;
                }
            }
        }
    }
    String::from_utf8(answer).unwrap()
}
