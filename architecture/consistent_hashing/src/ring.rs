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

/// Krug svih mogućih hash vrednosti. Na njemu su tačke servera, uređene
/// po vrednosti; posle poslednje opet dolazi prva.
pub struct Ring<'a> {
    points: Vec<(u32, &'a str)>,
}

impl<'a> Ring<'a> {
    /// Svaki server dobija `copies` tačaka, na nezavisnim mestima.
    pub fn new(servers: &[&'a str], copies: u32) -> Self {
        let mut points = Vec::new();
        for &server in servers {
            for copy in 0..copies {
                points.push((hash(&format!("{server}#{copy}")), server));
            }
        }
        // Uz vrednost se poredi i ime, pa redosled spiska ne utiče.
        points.sort_unstable();
        Self { points }
    }

    /// Prva tačka na mestu artikla ili iza njega.
    pub fn owner(&self, key: u32) -> Option<&'a str> {
        let place = hash(&key.to_string());
        let next = self.points.partition_point(|p| p.0 < place);
        // Iza poslednje tačke krug se nastavlja od početka.
        let point = self.points.get(next).or(self.points.first())?;
        Some(point.1)
    }
}
