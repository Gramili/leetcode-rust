//! Isti indeks, a kroz duži spisak se ide skokovima 1, 2, 4, 8...
use std::collections::HashMap;

pub struct WordDistance {
    places: HashMap<String, Vec<i32>>,
}

impl WordDistance {
    pub fn new(words_dict: Vec<String>) -> Self {
        let mut places: HashMap<String, Vec<i32>> = HashMap::new();
        for (i, word) in words_dict.into_iter().enumerate() {
            // čita se redom, pa je svaki spisak mesta odmah uređen
            places.entry(word).or_default().push(i as i32);
        }
        WordDistance { places }
    }

    pub fn shortest(&self, word1: String, word2: String) -> i32 {
        let (a, b) = (&self.places[&word1], &self.places[&word2]);
        let (short, long) = if a.len() <= b.len() { (a, b) } else { (b, a) };
        let mut best = i32::MAX;
        // sve pre `at` je levo od trenutnog mesta; nikad se ne vraća
        let mut at = 0;
        for &place in short {
            // skokovi: rest[0], rest[1], rest[3], rest[7]...
            let rest = &long[at..];
            let mut jump = 1;
            while jump <= rest.len() && rest[jump - 1] < place {
                jump *= 2;
            }
            // granica je između poslednja dva skoka, i tu se polovi
            let (low, high) = (jump / 2, (jump - 1).min(rest.len()));
            at += low + rest[low..high].partition_point(|&p| p < place);

            if at > 0 {
                best = best.min(place - long[at - 1]);
            }
            if at == long.len() {
                // desno nema više ničega, a dalja mesta su samo dalje
                break;
            }
            best = best.min(long[at] - place);
        }
        best
    }
}
