//! Stablo uređenih delova: isti niz u više redova, a u redu k su uređeni
//! delovi od 2^k elemenata. Opseg se sastavi od najviše dva dela po redu.
//! Izmena O(n), pitanje O(log² n), memorija O(n log n).

pub struct Tree {
    /// `rows[0]` je sam niz, a u svakom sledećem su delovi dvaput duži.
    rows: Vec<Vec<i32>>,
}

impl Tree {
    pub fn new(items: &[i32]) -> Self {
        let mut rows = vec![items.to_vec()];
        let mut size = 2;
        while size <= items.len() {
            let mut row = rows[rows.len() - 1].clone();
            // Dve polovine su već uređene, pa ih stabilno uređivanje spoji.
            for part in row.chunks_mut(size) {
                part.sort();
            }
            rows.push(row);
            size *= 2;
        }
        Self { rows }
    }

    /// Element na mestu `at` postaje `value`.
    pub fn set(&mut self, at: usize, value: i32) {
        let old = self.rows[0][at];
        for (k, row) in self.rows.iter_mut().enumerate() {
            let from = at >> k << k;
            let to = (from + (1 << k)).min(row.len());
            // U svakom redu tačno jedan deo sadrži ovaj element.
            let part = &mut row[from..to];
            let out = part.partition_point(|v| *v < old);
            let into = part.partition_point(|v| *v < value);
            if into > out {
                part.copy_within(out + 1..into, out);
                part[into - 1] = value;
            } else {
                part.copy_within(into..out, into + 1);
                part[into] = value;
            }
        }
    }

    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.
    pub fn below(&self, from: usize, to: usize, x: i32) -> usize {
        // Ivice u delovima reda k: deo `i` pokriva od `i << k`.
        let (mut lo, mut hi) = (from, to);
        let mut count = 0;
        for (k, row) in self.rows.iter().enumerate() {
            let part = |i: usize| {
                let whole = &row[i << k..(i + 1) << k];
                whole.partition_point(|v| *v < x)
            };
            if lo >= hi {
                break;
            }
            // Neparan deo je desna polovina: levu niko nije tražio.
            if lo % 2 == 1 {
                count += part(lo);
                lo += 1;
            }
            // Isto na desnoj ivici, koja je već van opsega.
            if hi % 2 == 1 {
                hi -= 1;
                count += part(hi);
            }
            lo /= 2;
            hi /= 2;
        }
        count
    }
}
