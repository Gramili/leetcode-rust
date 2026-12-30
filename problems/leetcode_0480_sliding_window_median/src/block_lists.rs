//! Niz se podeli na blokove dužine k, i svaki se uredi jednom. Prozor je
//! rep jednog bloka i početak sledećeg; oba su povezane liste po veličini.
//! O(n log k) vremena, a posle uređivanja O(1) po prozoru; O(k) memorije.

use std::mem;

/// Čvor je rang broja u bloku, od 1 do dužine bloka: manji rang znači da
/// broj nije veći. Nula je početak liste, a len + 1 njen kraj.
#[derive(Default)]
struct Block {
    // Pomoćni niz za uređivanje: broj i njegovo mesto, u jednom i64.
    order: Vec<i64>,
    // value[r] je broj ranga r; kraj ima vrednost veću od svih.
    value: Vec<i64>,
    // rank[i] je rang i-tog broja bloka, po redu iz niza.
    rank: Vec<u32>,
    prev: Vec<u32>,
    next: Vec<u32>,
    // Prvi čvor liste koji nije među small najmanjih iz prozora.
    border: usize,
    small: usize,
}

impl Block {
    /// Puna lista; prvih small brojeva je ispod granice. Nizovi prethodnog
    /// bloka se koriste ponovo.
    fn fill(&mut self, nums: &[i32], small: usize) {
        let len = nums.len();
        // Vrednost u gornjoj polovini, mesto u donjoj: uređivanje poredi
        // samo jedan broj, i nema jednakih.
        let pairs = nums.iter().zip(0_i64..);
        self.order.clear();
        self.order
            .extend(pairs.map(|(&x, i)| (i64::from(x) << 32) | i));
        self.order.sort_unstable();
        self.value.clear();
        self.value.push(i64::MIN);
        self.value.extend(self.order.iter().map(|pair| pair >> 32));
        self.value.push(i64::MAX);
        self.rank.resize(len, 0);
        for (&pair, r) in self.order.iter().zip(1..) {
            self.rank[pair as u32 as usize] = r;
        }
        let end = len as u32 + 1;
        self.prev.clear();
        self.prev.push(0);
        self.prev.extend(0..end);
        self.next.clear();
        self.next.extend(1..=end + 1);
        self.border = small + 1;
        self.small = small;
    }

    /// Izbaci sve, od poslednjeg ka prvom. Granica je tada kraj liste.
    fn clear(&mut self) {
        for i in (0..self.rank.len()).rev() {
            self.unlink(self.rank[i] as usize);
        }
        self.border = self.rank.len() + 1;
        self.small = 0;
    }

    fn unlink(&mut self, r: usize) {
        let (before, after) = (self.prev[r], self.next[r]);
        self.next[before as usize] = after;
        self.prev[after as usize] = before;
    }

    /// Izbaci i-ti broj bloka iz prozora.
    fn remove(&mut self, i: usize) {
        let r = self.rank[i] as usize;
        self.unlink(r);
        if r < self.border {
            self.small -= 1;
            return;
        }
        if r == self.border {
            self.border = self.next[r] as usize;
        }
        // Izašao je veći, a mesto treba osloboditi među manjima: jedan
        // od njih prelazi granicu.
        if self.small > 0 {
            self.border = self.prev[self.border] as usize;
            self.small -= 1;
        }
    }

    /// Vrati i-ti broj bloka. Sme samo obrnutim redom od izbacivanja.
    fn restore(&mut self, i: usize) {
        let r = self.rank[i] as usize;
        // Izbačen čvor još pamti svoje susede, i oni su opet pravi.
        let (before, after) = (self.prev[r], self.next[r]);
        self.next[before as usize] = r as u32;
        self.prev[after as usize] = r as u32;
        // Ušao je među manje, pa najveći od njih prelazi granicu.
        if r < self.border {
            self.border = self.prev[self.border] as usize;
        }
    }

    /// Najmanji broj iznad granice.
    fn first(&self) -> i64 {
        self.value[self.border]
    }

    /// Sledeći iza njega.
    fn second(&self) -> i64 {
        self.value[self.next[self.border] as usize]
    }

    /// Prvi iznad granice prelazi među manje.
    fn advance(&mut self) {
        self.border = self.next[self.border] as usize;
        self.small += 1;
    }
}

/// Ispod granice je uvek (k - 1) / 2 brojeva iz oba bloka zajedno.
pub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {
    let k = k as usize;
    let below = (k - 1) / 2;
    // Od dva bloka uzmi najmanji iznad granice, a za parno k i sledeći.
    let median = |a: &Block, b: &Block| {
        let (a, b) = if a.first() <= b.first() {
            (a, b)
        } else {
            (b, a)
        };
        let lower = a.first();
        let upper = if k % 2 == 1 {
            lower
        } else {
            a.second().min(b.first())
        };
        // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.
        (lower + upper) as f64 / 2.0
    };
    let mut result = Vec::with_capacity(nums.len() - k + 1);
    let mut blocks = nums.chunks(k);
    let Some(first) = blocks.next() else {
        return result;
    };
    let (mut left, mut right) = (Block::default(), Block::default());
    left.fill(first, below);
    // Prvi prozor je ceo prvi blok, pa je drugi još prazan.
    right.fill(&[], 0);
    result.push(median(&left, &right));
    for block in blocks {
        right.fill(block, 0);
        right.clear();
        // Poslednji blok sme da bude kraći; tada je kraj i prozora manje.
        for i in 0..block.len() {
            left.remove(i);
            right.restore(i);
            // Izlazak je možda oslobodio jedno mesto ispod granice.
            if left.small + right.small < below {
                if left.first() <= right.first() {
                    left.advance();
                } else {
                    right.advance();
                }
            }
            result.push(median(&left, &right));
        }
        // Ceo prozor je sada desni blok, i on postaje levi.
        mem::swap(&mut left, &mut right);
    }
    result
}
