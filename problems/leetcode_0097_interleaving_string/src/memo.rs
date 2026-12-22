//! Rekurzija koja pamti ćorsokake: svaki par ostataka samo jednom.
//! Vreme O(m · n), memorija O(m · n).

pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {
    struct Words<'a> {
        a: &'a [u8],
        b: &'a [u8],
        c: &'a [u8],
        /// dead[i][j]: odavde je već probano i ne može.
        dead: Vec<Vec<bool>>,
    }

    impl Words<'_> {
        /// Potrošeno je `i` slova prve i `j` slova druge reči.
        fn weave(&mut self, i: usize, j: usize) -> bool {
            // Mesto u trećoj reči nije poseban podatak: uvek je i + j.
            let Some(&next) = self.c.get(i + j) else {
                return true;
            };
            if self.dead[i][j] {
                return false;
            }
            if self.a.get(i) == Some(&next) && self.weave(i + 1, j) {
                return true;
            }
            if self.b.get(j) == Some(&next) && self.weave(i, j + 1) {
                return true;
            }
            // Uspeh odmah prekida celu pretragu, pa se pamti samo neuspeh.
            self.dead[i][j] = true;
            false
        }
    }

    if s1.len() + s2.len() != s3.len() {
        return false;
    }
    let dead = vec![vec![false; s2.len() + 1]; s1.len() + 1];
    let (a, b, c) = (s1.as_bytes(), s2.as_bytes(), s3.as_bytes());
    Words { a, b, c, dead }.weave(0, 0)
}
