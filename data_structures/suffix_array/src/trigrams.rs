//! Indeks trojki: za svaka tri susedna bajta spisak mesta gde počinju.
//! Priprema O(n), a pitanje zavisi od najkraćeg spiska među trojkama reči.

use std::collections::HashMap;

pub struct Text {
    text: Vec<u8>,
    places: HashMap<[u8; 3], Vec<u32>>,
}

impl Text {
    pub fn new(text: &str) -> Self {
        let text = text.as_bytes().to_vec();
        // Mesta su u 32 bita, pa tekst sme da ima do 4 GB.
        assert!(u32::try_from(text.len()).is_ok());
        let mut places: HashMap<_, Vec<u32>> = HashMap::new();
        for (at, triple) in text.windows(3).enumerate() {
            let triple = [triple[0], triple[1], triple[2]];
            places.entry(triple).or_default().push(at as u32);
        }
        Self { text, places }
    }

    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.
    pub fn find_all(&self, word: &str) -> Vec<usize> {
        let word = word.as_bytes();
        if word.len() < 3 {
            return self.scan(word);
        }
        // Najređa trojka ostavlja najmanje mesta za proveru.
        let mut rarest: (usize, &[u32]) = (0, &[]);
        for (skip, triple) in word.windows(3).enumerate() {
            let Some(places) = self.places.get(triple) else {
                // Jedne trojke nema nigde, pa nema ni reči.
                return Vec::new();
            };
            if skip == 0 || places.len() < rarest.1.len() {
                rarest = (skip, places);
            }
        }
        let (skip, places) = rarest;
        places
            .iter()
            // Trojka je usred reči, pa se od njenog mesta ide unazad.
            .filter_map(|&at| (at as usize).checked_sub(skip))
            .filter(|&at| self.text[at..].starts_with(word))
            .collect()
    }

    /// Za reč od jednog ili dva bajta indeks ne zna ništa.
    fn scan(&self, word: &[u8]) -> Vec<usize> {
        if word.is_empty() {
            return Vec::new();
        }
        (0..self.text.len())
            .filter(|&at| self.text[at..].starts_with(word))
            .collect()
    }
}
