//! Svi zbirovi se zapisuju unapred, u niz bitova po zbiru. Zbir dva broja
//! iz [−10⁵, 10⁵] je u [−2·10⁵, 2·10⁵], pa staje u 400.001 bit.
//! add O(n) za nov broj, find O(1).

const LIMIT: i32 = 100_000;
/// Mogućih brojeva ima 2·10⁵ + 1, a mogućih zbirova 4·10⁵ + 1.
const NUMBERS: usize = 2 * LIMIT as usize + 1;
const SUMS: usize = 4 * LIMIT as usize + 1;

/// Niz bitova; bit k je u reči k / 64, na mestu k % 64.
fn get(bits: &[u64], k: usize) -> bool {
    bits[k / 64] >> (k % 64) & 1 == 1
}

fn set(bits: &mut [u64], k: usize) {
    bits[k / 64] |= 1 << (k % 64);
}

pub struct TwoSum {
    // Bit k: postoje dva dodata broja sa zbirom k − 2·10⁵.
    sums: Vec<u64>,
    // Bit broj + 10⁵: broj je dodat bar jednom, odnosno bar dvaput.
    once: Vec<u64>,
    twice: Vec<u64>,
    // Različiti dodati brojevi, redom dodavanja.
    distinct: Vec<i32>,
}

impl TwoSum {
    pub fn new() -> Self {
        TwoSum {
            sums: vec![0; SUMS.div_ceil(64)],
            once: vec![0; NUMBERS.div_ceil(64)],
            twice: vec![0; NUMBERS.div_ceil(64)],
            distinct: Vec::new(),
        }
    }

    pub fn add(&mut self, number: i32) {
        let slot = (number + LIMIT) as usize;
        // Mesto zbira number + other u nizu bitova.
        let at = |other: i32| (number + other + 2 * LIMIT) as usize;
        if !get(&self.once, slot) {
            // Nov broj: zbir sa svakim ranijim različitim brojem.
            for &other in &self.distinct {
                set(&mut self.sums, at(other));
            }
            set(&mut self.once, slot);
            self.distinct.push(number);
        } else if !get(&self.twice, slot) {
            // Drugi primerak: tek sada postoji zbir number + number.
            set(&mut self.sums, at(number));
            set(&mut self.twice, slot);
        }
        // Treći i dalji primerak ne donose nov zbir.
    }

    pub fn find(&self, value: i32) -> bool {
        // Zbir van [−2·10⁵, 2·10⁵] ne može da nastane.
        if !(-2 * LIMIT..=2 * LIMIT).contains(&value) {
            return false;
        }
        get(&self.sums, (value + 2 * LIMIT) as usize)
    }
}

impl Default for TwoSum {
    fn default() -> Self {
        Self::new()
    }
}
