//! Svi izbori: od svakog slova ostaje jedno pojavljivanje, na sve načine.

/// Za svako slovo teksta grana se na „zadrži“ i „preskoči“.
pub fn remove_duplicate_letters(s: String) -> String {
    type Word = Vec<u8>;

    /// `taken` je skup uzetih slova, a `path` ista ta slova redom uzimanja.
    fn choose(rest: &[u8], taken: u32, path: &mut Word, best: &mut Word) {
        let Some((&letter, after)) = rest.split_first() else {
            // kraj teksta: svako slovo je uzeto tačno jednom
            if best.is_empty() || *path < *best {
                best.clone_from(path);
            }
            return;
        };
        let bit = 1 << (letter - b'a');
        if taken & bit != 0 {
            // već ga ima, pa ovo pojavljivanje otpada
            return choose(after, taken, path, best);
        }
        path.push(letter);
        choose(after, taken | bit, path, best);
        path.pop();
        // preskočiti sme samo ako se isto slovo javlja još negde kasnije
        if after.contains(&letter) {
            choose(after, taken, path, best);
        }
    }

    let mut best = Vec::new();
    choose(s.as_bytes(), 0, &mut Vec::new(), &mut best);
    String::from_utf8(best).expect("samo mala slova")
}
