//! Dva broja, red i mesto u njemu, uvek na broju koji je sledeći na redu.
//! Prazni redovi se preskaču unapred. Ukupno O(n + R); memorija O(1).

pub struct Vector2D {
    rows: Vec<Vec<i32>>,
    // Sledeći broj je rows[row][col], ili je row iza poslednjeg reda.
    row: usize,
    col: usize,
}

impl Vector2D {
    pub fn new(vec: Vec<Vec<i32>>) -> Self {
        let mut vector = Vector2D {
            rows: vec,
            row: 0,
            col: 0,
        };
        // I prvi red sme da bude prazan.
        vector.skip_finished();
        vector
    }

    /// Dok je trenutni red pročitan do kraja, pređi na početak sledećeg.
    fn skip_finished(&mut self) {
        // Petlja, a ne jedan if: praznih redova može da bude više zaredom.
        while let Some(row) = self.rows.get(self.row) {
            if self.col < row.len() {
                return;
            }
            self.row += 1;
            self.col = 0;
        }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.rows[self.row][self.col];
        self.col += 1;
        // Mesto se popravlja odmah, da has_next ne bi morao da traži.
        self.skip_finished();
        value
    }

    pub fn has_next(&self) -> bool {
        self.row < self.rows.len()
    }
}
