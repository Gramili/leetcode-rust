/// Broj koji za isti tekst daje isti rezultat na svakom računaru i u
/// svakoj verziji programa: FNV-1a, pa završno mešanje bitova.
pub fn hash(text: &str) -> u32 {
    let mut h: u32 = 2_166_136_261;
    for byte in text.bytes() {
        h = (h ^ u32::from(byte)).wrapping_mul(16_777_619);
    }
    // Bez ovoga bi slični brojevi artikala pali blizu jedan drugog.
    h = (h ^ (h >> 16)).wrapping_mul(0x85eb_ca6b);
    h = (h ^ (h >> 13)).wrapping_mul(0xc2b2_ae35);
    h ^ (h >> 16)
}

/// Server za artikal: ostatak pri deljenju brojem servera.
pub fn owner<'a>(key: u32, servers: &[&'a str]) -> Option<&'a str> {
    let h = hash(&key.to_string()) as usize;
    // Bez ijednog servera nema ni ostatka, pa ni odgovora.
    let index = h.checked_rem(servers.len())?;
    servers.get(index).copied()
}
