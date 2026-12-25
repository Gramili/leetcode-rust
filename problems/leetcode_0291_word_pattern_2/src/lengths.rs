//! Prvo dužine: izaberi dužinu reči za svako slovo, pa tek onda čitaj tekst.
//! Vreme O(n · 2ⁿ), dodatna memorija O(m), za tekst dužine n i obrazac dužine m.

pub fn word_pattern_match(pattern: String, s: String) -> bool {
    /// Kad su dužine poznate, rez je samo jedan. Da li prati obrazac?
    fn follows(pattern: &[u8], mut s: &str, length: &[usize; 26]) -> bool {
        let mut meaning = [None; 26];
        pattern.iter().all(|&letter| {
            let place = usize::from(letter - b'a');
            let (word, tail) = s.split_at(length[place]);
            s = tail;
            if meaning[place].is_none() && !meaning.contains(&Some(word)) {
                meaning[place] = Some(word);
            }
            meaning[place] == Some(word)
        })
    }

    /// `todo` su slova bez dužine i koliko puta se koje javlja, a `spare`
    /// koliko znakova ostaje kad svako od njih dobije samo jedan.
    fn choose(
        todo: &[(usize, usize)],
        spare: usize,
        length: &mut [usize; 26],
        check: &impl Fn(&[usize; 26]) -> bool,
    ) -> bool {
        let Some((&(place, copies), rest)) = todo.split_first() else {
            // Zbir dužina mora da pogodi tačno dužinu teksta.
            return spare == 0 && check(length);
        };
        // Duža reč za jedan znak troši po znak na svakom mestu slova.
        (0..=spare / copies).any(|extra| {
            length[place] = 1 + extra;
            choose(rest, spare - extra * copies, length, check)
        })
    }

    let letters = pattern.as_bytes();
    let Some(spare) = s.len().checked_sub(letters.len()) else {
        return false; // neko slovo bi ostalo bez ijednog znaka
    };
    let mut counts = [0; 26];
    for &letter in letters {
        counts[usize::from(letter - b'a')] += 1;
    }
    let todo: Vec<_> = (0..26)
        .map(|place| (place, counts[place]))
        .filter(|&(_, copies)| copies > 0)
        .collect();
    choose(&todo, spare, &mut [0; 26], &|length| {
        follows(letters, &s, length)
    })
}
