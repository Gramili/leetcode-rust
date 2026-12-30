//! Po jedan bit za svaku moguću vrednost; opsezi se čitaju iz bitova.
//! add_num O(1), get_intervals O(R); memorija O(R), R je raspon vrednosti.

const VALUES: usize = 10_001;
// U poslednjoj reči uvek ostaje nula iza najveće vrednosti,
// pa se i poslednji opseg negde završi.
const WORDS: usize = VALUES / 64 + 1;

pub struct SummaryRanges {
    // Bit v % 64 u reči v / 64 kaže da li je broj v stigao.
    words: [u64; WORDS],
}

impl SummaryRanges {
    // Default nije potreban; LeetCode zove samo new.
    #[allow(clippy::new_without_default)]
    pub fn new() -> Self {
        SummaryRanges { words: [0; WORDS] }
    }

    pub fn add_num(&mut self, value: i32) {
        let v = value as usize;
        // Ponovljen broj upisuje jedinicu preko jedinice.
        self.words[v / 64] |= 1 << (v % 64);
    }

    pub fn get_intervals(&self) -> Vec<Vec<i32>> {
        let mut ranges = Vec::new();
        let mut open = None; // početak opsega koji još traje
        let mut before = 0; // bit neposredno ispred ove reči
        for (w, &word) in self.words.iter().enumerate() {
            // Jedinica tamo gde se bit razlikuje od prethodnog:
            // tu opseg počinje, ili je prvi broj iza njega.
            let mut edges = word ^ (word << 1 | before);
            if edges == 0 {
                continue; // sve nule ili sve jedinice: ništa novo
            }
            before = word >> 63;
            while edges != 0 {
                let v = (w * 64) as i32 + edges.trailing_zeros() as i32;
                match open.take() {
                    None => open = Some(v),
                    Some(start) => ranges.push(vec![start, v - 1]),
                }
                edges &= edges - 1; // skini najnižu jedinicu
            }
        }
        ranges
    }
}
