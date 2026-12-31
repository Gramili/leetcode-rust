//! Dva nivoa (FKS): prvo seme podeli reči u kante, a svaka kanta od k reči
//! dobije svojih k² mesta i svoje seme bez sudara.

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
    /// Seme prvog nivoa.
    salt: u32,
    /// Za svaku kantu prvo mesto i seme. Na kraju je jedna suvišna.
    rooms: Vec<(usize, u32)>,
    slots: Vec<Option<(&'a str, u32)>>,
}

impl<'a> Map<'a> {
    /// `None` ako se neka reč ponavlja.
    pub fn new(pairs: &[(&'a str, u32)]) -> Option<Self> {
        let n = pairs.len();
        let hashes: Vec<u64> = pairs.iter().map(|p| hash(p.0)).collect();
        // Zbir kvadrata je u proseku ispod 2n, pa se 4n brzo nađe.
        let (salt, buckets) = (0..1_000).find_map(|salt| {
            let mut buckets = vec![Vec::new(); n];
            for (i, &h) in hashes.iter().enumerate() {
                buckets[spot(h, salt, n)].push(i);
            }
            let squares = buckets.iter().map(|b| b.len().pow(2));
            let total: usize = squares.sum();
            (total <= 4 * n).then_some((salt, buckets))
        })?;
        let mut rooms = Vec::with_capacity(n + 1);
        let mut slots = Vec::new();
        for bucket in &buckets {
            let (start, size) = (slots.len(), bucket.len().pow(2));
            slots.resize(start + size, None);
            // U k² mesta bar svako drugo seme prolazi bez sudara.
            let seed = (0..1_000).find(|&seed| {
                let room = &mut slots[start..];
                room.fill(None);
                bucket.iter().all(|&i| {
                    let at = spot(hashes[i], seed, size);
                    room[at].replace(pairs[i]).is_none()
                })
            })?;
            rooms.push((start, seed));
        }
        rooms.push((slots.len(), 0));
        slots.shrink_to_fit();
        Some(Self { salt, rooms, slots })
    }

    pub fn get(&self, word: &str) -> Option<u32> {
        let h = hash(word);
        let bucket = spot(h, self.salt, self.rooms.len() - 1);
        let &(start, seed) = self.rooms.get(bucket)?;
        let &(end, _) = self.rooms.get(bucket + 1)?;
        let room = &self.slots[start..end];
        let (key, value) = (*room.get(spot(h, seed, room.len()))?)?;
        (key == word).then_some(value)
    }

    /// Broj mesta drugog nivoa, i praznih.
    pub fn places(&self) -> usize {
        self.slots.len()
    }
}
