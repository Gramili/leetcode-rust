//! Jedno seme za sve: toliko velika tabela da se lako nađe raspored u kom
//! nijedne dve reči nisu na istom mestu. Za n reči treba n² mesta.

/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.
fn hash(word: &str) -> u64 {
    let start = 0xCBF2_9CE4_8422_2325;
    let mut h: u64 = word.bytes().fold(start, |h, byte| {
        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)
    });
    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
    h ^ (h >> 32)
}

/// Mesto od 0 do `size`. Drugo seme daje sasvim drugačiji raspored.
fn spot(hash: u64, seed: u32, size: usize) -> usize {
    let x = (hash ^ u64::from(seed)).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    let x = (x ^ (x >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
    // Gornja 32 bita su razlomak od 0 do 1, a množe se veličinom.
    (((x >> 32) * size as u64) >> 32) as usize
}

pub struct Map<'a> {
    seed: u32,
    slots: Vec<Option<(&'a str, u32)>>,
}

impl<'a> Map<'a> {
    /// `None` ako se neka reč ponavlja.
    pub fn new(pairs: &[(&'a str, u32)]) -> Option<Self> {
        let size = pairs.len() * pairs.len();
        // Dve iste reči se sudare sa svakim semenom, pa granica treba.
        (0..1_000).find_map(|seed| {
            let mut slots = vec![None; size];
            for &(word, value) in pairs {
                let slot = &mut slots[spot(hash(word), seed, size)];
                if slot.replace((word, value)).is_some() {
                    // Sudar: ovo seme ne valja, probaj sledeće.
                    return None;
                }
            }
            Some(Self { seed, slots })
        })
    }

    pub fn get(&self, word: &str) -> Option<u32> {
        let at = spot(hash(word), self.seed, self.slots.len());
        let (key, value) = (*self.slots.get(at)?)?;
        // Mesto je jedino moguće, ali na njemu može da bude druga reč.
        (key == word).then_some(value)
    }

    /// Broj mesta, i praznih.
    pub fn places(&self) -> usize {
        self.slots.len()
    }
}
