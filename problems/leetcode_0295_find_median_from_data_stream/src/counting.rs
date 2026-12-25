//! Broji koliko puta je stigla koja vrednost, i zbir po blokovima od 500.
//! add_num O(1), find_median O(√R); memorija O(R), R je raspon vrednosti.

const LOWEST: i32 = -100_000;
const VALUES: usize = 200_001;
const BLOCK: usize = 500;

pub struct MedianFinder {
    len: u32,
    // counts[v] je broj pojavljivanja vrednosti LOWEST + v.
    counts: Vec<u32>,
    // blocks[b] je zbir 500 uzastopnih brojača.
    blocks: Vec<u32>,
}

impl MedianFinder {
    // Default nije potreban; LeetCode zove samo new.
    #[allow(clippy::new_without_default)]
    pub fn new() -> Self {
        MedianFinder {
            len: 0,
            counts: vec![0; VALUES],
            blocks: vec![0; VALUES.div_ceil(BLOCK)],
        }
    }

    pub fn add_num(&mut self, num: i32) {
        let v = (num - LOWEST) as usize;
        self.counts[v] += 1;
        self.blocks[v / BLOCK] += 1;
        self.len += 1;
    }

    /// Broj na mestu k u uređenom nizu, brojano od nule.
    fn nth(&self, mut k: u32) -> i32 {
        // Ceo blok se preskače dok traženi nije u njemu.
        let mut block = 0;
        while self.blocks[block] <= k {
            k -= self.blocks[block];
            block += 1;
        }
        // Zatim isto to, vrednost po vrednost, unutar bloka.
        let mut v = block * BLOCK;
        while self.counts[v] <= k {
            k -= self.counts[v];
            v += 1;
        }
        LOWEST + v as i32
    }

    pub fn find_median(&self) -> f64 {
        let upper = self.nth(self.len / 2);
        if self.len % 2 == 1 {
            return f64::from(upper);
        }
        let lower = self.nth(self.len / 2 - 1);
        f64::from(lower + upper) / 2.0
    }
}
