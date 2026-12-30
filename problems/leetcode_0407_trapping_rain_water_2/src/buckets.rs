//! Umesto gomile po jedna kanta za svaku visinu; nivo samo raste.

/// Isto kretanje kao sa gomilom, a najniže polje se nađe bez poređenja.
pub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {
    /// Polja istog nivoa su nanizana. Broj 0 znači „nema“, pa se svako
    /// polje pamti uvećano za jedan.
    struct Buckets {
        first: Vec<u32>, // za svaki nivo: prvo polje u kanti
        next: Vec<u32>,  // za svako polje: sledeće u istoj kanti
        busy: Vec<u64>,  // po jedan bit za svaku kantu koja nije prazna
        word: usize,     // pre ove reči su sve kante već ispražnjene
    }

    impl Buckets {
        fn put(&mut self, level: i32, at: usize) {
            let level = level as usize;
            // polje staje na početak, a dotadašnje prvo ide iza njega
            self.next[at] = self.first[level];
            self.first[level] = at as u32 + 1;
            self.busy[level / 64] |= 1 << (level % 64);
        }

        /// Polje iz najniže kante koja nije prazna.
        fn pop(&mut self) -> Option<(i32, usize)> {
            while let Some(bits) = self.busy.get_mut(self.word) {
                if *bits == 0 {
                    self.word += 1; // 64 prazne kante odjednom
                    continue;
                }
                let level = self.word * 64 + bits.trailing_zeros() as usize;
                if self.first[level] == 0 {
                    *bits &= *bits - 1; // kanta se u međuvremenu ispraznila
                    continue;
                }
                let at = self.first[level] as usize - 1;
                self.first[level] = self.next[at];
                return Some((level as i32, at));
            }
            None
        }
    }

    let (rows, cols) = (height_map.len(), height_map[0].len());
    // sve u jednom nizu, a mesto (r, c) je broj r * cols + c
    let height: Vec<i32> = height_map.into_iter().flatten().collect();
    let top = height.iter().max().map_or(0, |h| *h as usize);
    let mut border = Buckets {
        first: vec![0; top + 1],
        next: vec![0; rows * cols],
        busy: vec![0; top / 64 + 1],
        word: 0,
    };
    let mut seen = vec![false; rows * cols];
    for r in 0..rows {
        for c in 0..cols {
            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {
                let at = r * cols + c;
                seen[at] = true;
                border.put(height[at], at);
            }
        }
    }
    let mut water = 0;
    while let Some((level, at)) = border.pop() {
        let c = at % cols;
        // prvi član para kaže da li sused postoji
        let near = [
            (at >= cols, at.wrapping_sub(cols)),
            (at + cols < height.len(), at + cols),
            (c > 0, at.wrapping_sub(1)),
            (c + 1 < cols, at + 1),
        ];
        for (inside, to) in near {
            if !inside || seen[to] {
                continue;
            }
            seen[to] = true;
            water += (level - height[to]).max(0);
            // nikad ispod trenutnog nivoa, pa se unazad ne gleda
            border.put(level.max(height[to]), to);
        }
    }
    water
}
