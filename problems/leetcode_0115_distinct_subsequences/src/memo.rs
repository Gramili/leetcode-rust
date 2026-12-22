//! Rekurzija sa pamćenjem: svaki par ostataka se broji samo jednom.
//! Vreme O(m · n), memorija O(m · n).

pub fn num_distinct(s: String, t: String) -> i32 {
    struct Words<'a> {
        text: &'a [u8],
        wanted: &'a [u8],
        /// known[i][j]: broj načina od slova i, odnosno j, pa do kraja.
        known: Vec<Vec<Option<u32>>>,
    }

    impl Words<'_> {
        fn count(&mut self, i: usize, j: usize) -> u32 {
            // Tražena reč je cela sastavljena.
            if j == self.wanted.len() {
                return 1;
            }
            // Ostalo je manje slova nego što treba, pa ne može.
            if self.text.len() - i < self.wanted.len() - j {
                return 0;
            }
            // Do istog para ostataka se stiže raznim brisanjima.
            if let Some(ways) = self.known[i][j] {
                return ways;
            }
            // Slovo i se preskoči, a ako se poklapa, probaj i da se uzme.
            let mut ways = self.count(i + 1, j);
            if self.text[i] == self.wanted[j] {
                // Međurezultat sme da premaši 32 bita, a odgovor ne.
                ways = ways.wrapping_add(self.count(i + 1, j + 1));
            }
            self.known[i][j] = Some(ways);
            ways
        }
    }

    let (text, wanted) = (s.as_bytes(), t.as_bytes());
    let known = vec![vec![None; wanted.len()]; text.len()];
    let mut words = Words {
        text,
        wanted,
        known,
    };
    words.count(0, 0) as i32
}
