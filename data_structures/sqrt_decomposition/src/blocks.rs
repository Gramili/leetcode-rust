//! Podela na blokove: uz niz stoji i njegova kopija, uređena unutar svakog
//! bloka. Celi blokovi odgovaraju polovljenjem, a ivice se pregledaju.
//! Izmena O(s), pitanje O(s + (n / s) · log s); s je dužina bloka.

pub struct Blocks {
    items: Vec<i32>,
    /// Isti brojevi, ali uređeni unutar svakog bloka.
    sorted: Vec<i32>,
    size: usize,
}

impl Blocks {
    /// Dužina bloka je `size`; najbolja se nalazi merenjem.
    pub fn new(items: &[i32], size: usize) -> Self {
        assert!(size > 0, "blok mora da ima bar jedan element");
        let mut sorted = items.to_vec();
        for block in sorted.chunks_mut(size) {
            block.sort_unstable();
        }
        Self {
            items: items.to_vec(),
            sorted,
            size,
        }
    }

    /// Element na mestu `at` postaje `value`.
    pub fn set(&mut self, at: usize, value: i32) {
        let old = std::mem::replace(&mut self.items[at], value);
        let from = at / self.size * self.size;
        let to = (from + self.size).min(self.items.len());
        // Ostali blokovi ne znaju ni za staru ni za novu vrednost.
        let block = &mut self.sorted[from..to];
        let out = block.partition_point(|v| *v < old);
        let into = block.partition_point(|v| *v < value);
        if into > out {
            // Stara izlazi levo od nove: oni između se pomere ulevo.
            block.copy_within(out + 1..into, out);
            block[into - 1] = value;
        } else {
            // Nova ulazi levo od stare: oni između se pomere udesno.
            block.copy_within(into..out, into + 1);
            block[into] = value;
        }
    }

    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.
    pub fn below(&self, from: usize, to: usize, x: i32) -> usize {
        let loose = |part: &[i32]| part.iter().filter(|v| **v < x).count();
        // Prvi blok koji ceo staje, i prvi posle njih koji ne staje.
        let first = from.div_ceil(self.size);
        let last = to / self.size;
        if first >= last {
            // Nijedan blok nije ceo u opsegu.
            return loose(&self.items[from..to]);
        }
        let (start, end) = (first * self.size, last * self.size);
        let mut count = 0;
        for block in self.sorted[start..end].chunks(self.size) {
            // Blok je uređen, pa je broj manjih samo mesto granice.
            count += block.partition_point(|v| *v < x);
        }
        count += loose(&self.items[from..start]);
        count + loose(&self.items[end..to])
    }
}
