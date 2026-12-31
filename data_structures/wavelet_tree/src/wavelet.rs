//! Wavelet tree po nivoima: svaki nivo čuva samo po jedan bit elementa, a
//! elementi sa nulom prelaze levo, sa jedinicom desno.
//! Pravljenje O(n · b), pitanje O(b), memorija O(n · b) bitova; b je broj
//! bitova najveće vrednosti.

struct Level {
    /// Po 64 bita, i uz njih koliko jedinica ima pre te reči.
    words: Vec<(u64, u32)>,
    /// Koliko nula ima ceo nivo: odatle u sledećem počinju jedinice.
    zeros: usize,
}

impl Level {
    /// Koliko nula ima na prvih `end` mesta, bez obilaska.
    fn zeros_before(&self, end: usize) -> usize {
        let (word, before) = self.words[end / 64];
        // Ostaju samo bitovi ispod traženog mesta.
        let low = word & ((1 << (end % 64)) - 1);
        end - before as usize - low.count_ones() as usize
    }
}

pub struct Wavelet {
    /// Prvi nivo je najviši bit.
    levels: Vec<Level>,
    len: usize,
}

impl Wavelet {
    pub fn new(items: &[u32]) -> Self {
        let most = items.iter().copied().max().unwrap_or(0);
        let width = u32::BITS - most.leading_zeros();
        let mut now = items.to_vec();
        let mut levels = Vec::new();
        for bit in (0..width).rev() {
            let mut words = vec![(0, 0); now.len() / 64 + 1];
            for (i, v) in now.iter().enumerate() {
                words[i / 64].0 |= u64::from(v >> bit & 1) << (i % 64);
            }
            let mut before = 0;
            for word in &mut words {
                word.1 = before;
                before += word.0.count_ones();
            }
            // Dve gomile, a unutar svake ostaje dotadašnji redosled.
            let one = |v: &u32| v >> bit & 1 == 1;
            let two: (Vec<_>, Vec<_>) = now.into_iter().partition(one);
            let (ones, mut next) = two;
            let zeros = next.len();
            next.extend(ones);
            now = next;
            levels.push(Level { words, zeros });
        }
        let len = items.len();
        Self { levels, len }
    }

    /// k-ti najmanji od `from` do `to`, bez `to`. Najmanji je za `k = 0`.
    pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {
        assert!(to <= self.len, "opseg van niza");
        if k >= to.checked_sub(from)? {
            return None;
        }
        let (mut from, mut to, mut k, mut value) = (from, to, k, 0);
        for level in &self.levels {
            let (a, b) = (level.zeros_before(from), level.zeros_before(to));
            value *= 2;
            if k < b - a {
                // Traženi ima nulu: opseg postaje samo ti elementi.
                (from, to) = (a, b);
            } else {
                // Svi sa nulom su manji od njega, pa se preskoče.
                k -= b - a;
                (from, to) = (level.zeros + from - a, level.zeros + to - b);
                value += 1;
            }
        }
        Some(value)
    }

    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.
    pub fn below(&self, from: usize, to: usize, x: u32) -> usize {
        assert!(from <= to && to <= self.len, "opseg van niza");
        let width = self.levels.len();
        if u64::from(x) >> width > 0 {
            // Granica ima više bitova od svakog elementa.
            return to - from;
        }
        let (mut from, mut to, mut count) = (from, to, 0);
        for (i, level) in self.levels.iter().enumerate() {
            let (a, b) = (level.zeros_before(from), level.zeros_before(to));
            if x >> (width - 1 - i) & 1 == 0 {
                // Oni sa jedinicom su veći od x: više se ne gledaju.
                (from, to) = (a, b);
            } else {
                // Oni sa nulom su sigurno manji, pa se odmah broje.
                count += b - a;
                (from, to) = (level.zeros + from - a, level.zeros + to - b);
            }
        }
        count
    }
}
