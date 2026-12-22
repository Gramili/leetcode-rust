//! Za svako mesto i svako slovo jedan skup: koje reči tu imaju to slovo.
//! Skup je niz bitova, pa se obrazac proverava presekom, po 128 reči.

#[derive(Default)]
struct Group {
    /// Koliko je reči ove dužine dodato.
    count: usize,
    /// Blokovi od po 128 reči. Blok ima 26 · L brojeva, po jedan za svaki
    /// par (mesto, slovo); bit k je k-ta reč tog bloka.
    sets: Vec<u128>,
}

#[derive(Default)]
pub struct WordDictionary {
    /// Na mestu L su reči od L slova.
    by_length: Vec<Group>,
}

impl WordDictionary {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_word(&mut self, word: String) {
        let len = word.len();
        if self.by_length.len() <= len {
            self.by_length.resize_with(len + 1, Group::default);
        }
        let group = &mut self.by_length[len];
        let bit = group.count % 128;
        if bit == 0 {
            // Prethodni blok je pun: dodaj nov, sa praznim skupovima.
            group.sets.resize(group.sets.len() + 26 * len, 0);
        }
        // Reč ide u poslednji blok, u po jedan skup za svako svoje slovo.
        let block = group.sets.len() - 26 * len;
        for (place, letter) in word.bytes().enumerate() {
            let slot = usize::from(letter - b'a');
            group.sets[block + 26 * place + slot] |= 1 << bit;
        }
        group.count += 1;
    }

    pub fn search(&self, word: String) -> bool {
        let Some(group) = self.by_length.get(word.len()) else {
            return false;
        };
        group.sets.chunks_exact(26 * word.len()).any(|block| {
            // Kreni od svih 128 reči, pa zadrži one koje imaju svako slovo.
            let mut left = !0;
            for (sets, letter) in block.chunks_exact(26).zip(word.bytes()) {
                // Tačka ne postavlja uslov, pa se njeno mesto preskače.
                if letter != b'.' {
                    left &= sets[usize::from(letter - b'a')];
                }
                // Niko nije ostao: ostala slova to ne mogu da promene.
                if left == 0 {
                    return false;
                }
            }
            true
        })
    }
}
