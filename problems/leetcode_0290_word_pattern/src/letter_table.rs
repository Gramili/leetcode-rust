//! Tabela od 26 reči; drugi smer se pita samo za novo slovo.
//! Vreme O(n), dodatna memorija O(1), gde je n dužina teksta.

pub fn word_pattern(pattern: String, s: String) -> bool {
    // Za svako slovo azbuke: reč koju znači, ako je već viđeno.
    let mut meaning: [Option<&str>; 26] = [None; 26];
    let mut words = s.split(' ');

    for letter in pattern.bytes() {
        // Reči je ponestalo pre slova.
        let Some(word) = words.next() else {
            return false;
        };
        let place = usize::from(letter - b'a');
        match meaning[place] {
            // Poznato slovo: mora da znači istu reč kao ranije.
            Some(known) if known == word => {}
            Some(_) => return false,
            None => {
                // Novo slovo: nijedno drugo ne sme već da znači ovu reč.
                if meaning.contains(&Some(word)) {
                    return false;
                }
                meaning[place] = Some(word);
            }
        }
    }
    // Ni reč ne sme da ostane bez svog slova.
    words.next().is_none()
}
