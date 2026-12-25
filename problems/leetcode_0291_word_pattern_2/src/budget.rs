//! Vraćanje unazad sa računom dužina: reč ne sme da pojede tuđe znakove.
//! Vreme O(n · 2ⁿ), dodatna memorija O(m), za tekst dužine n i obrazac dužine m.

pub fn word_pattern_match(pattern: String, s: String) -> bool {
    /// Za svako slovo azbuke: reč koju znači, ako je već izabrana.
    type Table<'a> = [Option<&'a str>; 26];

    fn fits<'a>(pattern: &[u8], s: &'a str, meaning: &mut Table<'a>) -> bool {
        let Some((&letter, rest)) = pattern.split_first() else {
            return s.is_empty();
        };
        let place = usize::from(letter - b'a');
        // Poznato slovo nema izbora: tekst mora da počne njegovom rečju.
        if let Some(word) = meaning[place] {
            return s
                .strip_prefix(word)
                .is_some_and(|tail| fits(rest, tail, meaning));
        }

        // Najmanje znakova za ostatak: poznata reč cela, nepoznata bar 1.
        let (mut least, mut copies, mut others) = (0, 0, 0);
        for &next in pattern {
            match meaning[usize::from(next - b'a')] {
                Some(word) => least += word.len(),
                None if next == letter => copies += 1,
                None => others += 1,
            }
        }
        let Some(spare) = s.len().checked_sub(least + copies + others) else {
            return false;
        };
        // Svaki dodatni znak se plaća na svakom mestu ovog slova.
        let longest = 1 + spare / copies;
        let mut shortest = 1;
        if others == 0 {
            // Jedino nepoznato slovo: mora da potroši tačno sav višak.
            if spare % copies != 0 {
                return false;
            }
            shortest = longest;
        }
        for end in shortest..=longest {
            let word = &s[..end];
            // Nijedno drugo slovo ne sme već da znači ovu reč.
            if !meaning.contains(&Some(word)) {
                meaning[place] = Some(word);
                if fits(rest, &s[end..], meaning) {
                    return true;
                }
            }
        }
        // Slovo se vraća bez značenja onome ko je pozvao.
        meaning[place] = None;
        false
    }

    fits(pattern.as_bytes(), &s, &mut [None; 26])
}
