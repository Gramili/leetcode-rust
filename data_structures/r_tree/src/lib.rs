//! Koji pravougaonici dodiruju zadati prozor, na četiri načina: prolaz,
//! mreža ćelija, R-tree koji raste i R-tree složen odjednom.

pub mod grid;
pub mod grown;
pub mod packed;
pub mod scan;

pub type Rect = [[u32; 2]; 2];

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
pub struct Random(pub u64);

impl Random {
    pub fn below(&mut self, n: u32) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % u64::from(n)) as u32
    }

    /// Pravougaonik sa stranicama od 0 do `most`, unutar mape `side`.
    pub fn rect(&mut self, side: u32, most: u32) -> Rect {
        let low = [self.below(side), self.below(side)];
        [low, low.map(|x| (x + self.below(most + 1)).min(side - 1))]
    }
}

#[cfg(test)]
mod tests {
    use super::{Random, Rect, grid::Grid, grown::GrownTree, packed::PackedTree, scan::Scan};

    fn sorted(mut ids: Vec<u32>) -> Vec<u32> {
        ids.sort_unstable();
        ids
    }

    /// Najprostiji model: deli li bar jedno polje, brojano polje po polje.
    fn by_fields(rects: &[Rect], window: &Rect) -> Vec<u32> {
        let has = |r: &Rect, x: u32, y: u32| {
            (r[0][0]..=r[1][0]).contains(&x) && (r[0][1]..=r[1][1]).contains(&y)
        };
        let shares = |r: &Rect| {
            (window[0][0]..=window[1][0])
                .any(|x| (window[0][1]..=window[1][1]).any(|y| has(r, x, y)))
        };
        let all = (0..).zip(rects).filter(|(_, r)| shares(r));
        all.map(|(id, _)| id).collect()
    }

    #[test]
    fn all_agree_with_the_model() {
        let mut random = Random(7);
        for n in (0..30).chain([100, 400]) {
            for (most, max) in [(0, 2), (3, 3), (12, 4), (31, 16)] {
                let mut rects: Vec<Rect> = (0..n).map(|_| random.rect(32, most)).collect();
                if most == 3 {
                    // Sve isto: podela nema šta da razdvoji.
                    rects = vec![[[4, 4], [6, 6]]; n];
                }
                let mut scan = Scan::new(&rects[..n / 2]);
                let mut grid = Grid::new(&rects[..n / 2], 5, 2);
                let mut grown = GrownTree::new(&rects[..n / 2], max);
                for rect in &rects[n / 2..] {
                    scan.add(*rect);
                    grid.add(*rect);
                    grown.add(*rect);
                }
                let packed = PackedTree::new(&rects, max);
                for _ in 0..40 {
                    let window = random.rect(32, 10);
                    let want = by_fields(&rects, &window);
                    assert_eq!(scan.touching(&window), want);
                    assert_eq!(sorted(grid.touching(&window)), want);
                    assert_eq!(sorted(grown.touching(&window)), want);
                    assert_eq!(sorted(packed.touching(&window)), want);
                }
                for groups in [grown.groups(), packed.groups()] {
                    assert!(groups.iter().all(|g| g.len() <= max));
                    let all = sorted(groups.concat());
                    assert_eq!(all, (0..n as u32).collect::<Vec<_>>());
                }
                // Od podele naviše svaka grupa ima bar trećinu mesta.
                if n > max {
                    let least = max.div_ceil(3);
                    assert!(grown.groups().iter().all(|g| g.len() >= least));
                }
            }
        }
    }

    /// Početni primer sa stranice: odgovor i grupe sa slike.
    #[test]
    fn page_example() {
        let rects = page_rects();
        let window = [[7, 7], [11, 10]];
        assert_eq!(Scan::new(&rects).touching(&window), [5, 8]);
        assert_eq!(sorted(Grid::new(&rects, 4, 2).touching(&window)), [5, 8]);
        let grown = GrownTree::new(&rects, 4);
        assert_eq!(sorted(grown.touching(&window)), [5, 8]);
        let packed = PackedTree::new(&rects, 4);
        assert_eq!(sorted(packed.touching(&window)), [5, 8]);
        let drawn: [&[u32]; 4] = [&[0, 3, 9], &[8, 6], &[7, 2, 1], &[4, 5]];
        assert_eq!(grown.groups(), drawn);
        let drawn: [&[u32]; 3] = [&[0, 4, 9, 3], &[5, 8, 7, 1], &[6, 2]];
        assert_eq!(packed.groups(), drawn);
    }

    /// Prazan prozor i prozor preko ivice mape.
    #[test]
    fn the_edges() {
        let rects = page_rects();
        let far = [[15, 15], [90, 90]];
        assert_eq!(Grid::new(&rects, 4, 2).touching(&far), []);
        let all = [[0, 0], [u32::MAX, u32::MAX]];
        assert_eq!(Grid::new(&rects, 4, 2).touching(&all).len(), 10);
        assert_eq!(PackedTree::new(&[], 4).touching(&all), []);
        assert_eq!(GrownTree::new(&[], 4).touching(&all), []);
    }

    fn page_rects() -> Vec<Rect> {
        let text = "1,1..3,2 1,12..3,15 13,12..15,14 2,4..4,6 9,1..10,4 11,5..14,7 \
                    12,9..13,11 4,11..6,13 0,8..15,9 5,2..6,3";
        let point = |s: &str| {
            let (x, y) = s.split_once(',').expect("x,y");
            [x.parse().expect("broj"), y.parse().expect("broj")]
        };
        let one = |s: &str| {
            let (low, high) = s.split_once("..").expect("dva ugla");
            [point(low), point(high)]
        };
        text.split_whitespace().map(one).collect()
    }
}
