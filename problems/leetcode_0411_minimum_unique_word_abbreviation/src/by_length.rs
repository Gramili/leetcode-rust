//! Sve skraćenice, od najkraće: svaka se poredi sa celim rečnikom, a prva
//! koja ne odgovara nijednoj reči je odgovor.

pub fn min_abbreviation(target: String, dictionary: Vec<String>) -> String {
    /// Dužina skraćenice: računa se svako zadržano slovo, i od svake grupe
    /// sakrivenih samo prvo. Ceo broj je zato jedan znak.
    fn length(n: usize, kept: u32) -> usize {
        let stays = |i: usize| kept >> i & 1 == 1;
        (0..n)
            .filter(|&i| stays(i) || i == 0 || stays(i - 1))
            .count()
    }

    /// Skraćenica za izbor slova koja ostaju.
    fn shorten(word: &str, kept: u32) -> String {
        let (mut text, mut run) = (String::new(), 0);
        for (i, letter) in word.chars().enumerate() {
            if kept >> i & 1 == 0 {
                run += 1;
                continue;
            }
            if run > 0 {
                text += &run.to_string();
                run = 0;
            }
            text.push(letter);
        }
        // grupa na samom kraju nema slovo iza sebe
        if run > 0 {
            text += &run.to_string();
        }
        text
    }

    /// Da li skraćenica odgovara reči: zadatak 408, dva pokazivača.
    fn fits(word: &[u8], abbr: &str) -> bool {
        let (mut at, mut skip) = (0, 0);
        for c in abbr.bytes() {
            if c.is_ascii_digit() {
                skip = skip * 10 + usize::from(c - b'0');
                continue;
            }
            at += skip;
            skip = 0;
            if word.get(at) != Some(&c) {
                return false;
            }
            at += 1;
        }
        // ovde otpadaju i reči druge dužine
        at + skip == word.len()
    }

    // Čuva se samo izbor: dva miliona gotovih tekstova bi zauzelo mnogo
    // više od dva miliona parova brojeva.
    let n = target.len();
    let mut order: Vec<(usize, u32)> = (0..1 << n).map(|kept| (length(n, kept), kept)).collect();
    order.sort_unstable();

    for (_, kept) in order {
        let abbr = shorten(&target, kept);
        // jedna reč kojoj odgovara je dovoljna da otpadne
        if !dictionary.iter().any(|w| fits(w.as_bytes(), &abbr)) {
            return abbr;
        }
    }
    // Samo ako je i cela reč u rečniku, a zadatak to isključuje.
    target
}
