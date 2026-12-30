//! Spiskovi mesta: za svako slovo uređen spisak, pa polovljenje u njemu.

/// Mesta se upisuju sleva, pa je svaki spisak uređen sam od sebe.
pub fn is_subsequence(s: String, t: String) -> bool {
    /// Pravi se jednom za t: svako mesto uđe u tačno jedan spisak.
    fn prepare(t: &[u8]) -> [Vec<u32>; 26] {
        let mut places = [const { Vec::new() }; 26];
        for (i, letter) in t.iter().enumerate() {
            places[usize::from(letter - b'a')].push(i as u32);
        }
        places
    }

    /// Jedno pitanje: za svako slovo jedna pretraga u njegovom spisku.
    fn contains(places: &[Vec<u32>; 26], s: &[u8]) -> bool {
        let mut from = 0;
        for letter in s {
            let list = &places[usize::from(letter - b'a')];
            // sva mesta pre `from` su na početku, jer je spisak uređen
            let skipped = list.partition_point(|&place| place < from);
            let Some(place) = list.get(skipped) else {
                return false;
            };
            from = place + 1;
        }
        true
    }

    contains(&prepare(t.as_bytes()), s.as_bytes())
}
