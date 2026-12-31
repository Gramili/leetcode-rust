//! R-tree napravljen odjednom (Sort-Tile-Recursive): trake po x, u svakoj
//! red po y, pa grupe redom. Pravljenje O(n log n), pitanje najgore O(n).

/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.
pub type Rect = [[u32; 2]; 2];

pub struct PackedTree {
    /// Broj pravougaonika na svakom mestu najnižeg nivoa.
    ids: Vec<u32>,
    /// `levels[0]` su sami pravougaonici, a svaki sledeći nivo ima jedan
    /// okvir za svakih `max` zapisa ispod sebe.
    levels: Vec<Vec<Rect>>,
    max: usize,
}

impl PackedTree {
    pub fn new(rects: &[Rect], max: usize) -> Self {
        assert!(max >= 2);
        // Dvostruka sredina; deljenje sa 2 ne menja red.
        let middle = |id: u32, axis: usize| {
            let r = &rects[id as usize];
            u64::from(r[0][axis]) + u64::from(r[1][axis])
        };
        let mut ids: Vec<u32> = (0..rects.len() as u32).collect();
        ids.sort_by_key(|&id| (middle(id, 0), id));
        // Koliko traka, toliko i grupa u traci: polja ispadnu kvadratna.
        let groups = rects.len().div_ceil(max);
        let strips = (groups as f64).sqrt().ceil() as usize;
        for strip in ids.chunks_mut((strips * max).max(1)) {
            strip.sort_by_key(|&id| (middle(id, 1), id));
        }
        let bottom = ids.iter().map(|&id| rects[id as usize]).collect();
        let mut levels: Vec<Vec<Rect>> = vec![bottom];
        // Nivo po nivo, dok ne ostane jedan okvir oko svega.
        while levels[levels.len() - 1].len() > 1 {
            let below = &levels[levels.len() - 1];
            levels.push(below.chunks(max).map(around).collect());
        }
        Self { ids, levels, max }
    }

    /// Brojevi pravougaonika koji dodiruju `window`.
    pub fn touching(&self, window: &Rect) -> Vec<u32> {
        let mut out = Vec::new();
        let top = self.levels.len() - 1;
        self.collect([top, 0], window, &mut out);
        out
    }

    /// `at` je nivo, i mesto na njemu od kog grupa počinje.
    fn collect(&self, at: [usize; 2], window: &Rect, out: &mut Vec<u32>) {
        let [level, from] = at;
        let rects = &self.levels[level];
        let to = rects.len().min(from + self.max);
        for (i, rect) in (from..).zip(&rects[from..to]) {
            if !touch(rect, window) {
                continue;
            }
            if level == 0 {
                out.push(self.ids[i]);
            } else {
                // Mesto grupe ispod se računa, ne čuva.
                self.collect([level - 1, i * self.max], window, out);
            }
        }
    }

    /// Grupe na najnižem nivou, za proveru i crtež.
    pub fn groups(&self) -> Vec<Vec<u32>> {
        self.ids.chunks(self.max).map(<[u32]>::to_vec).collect()
    }
}

/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.
fn touch(a: &Rect, b: &Rect) -> bool {
    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])
}

/// Najmanji okvir oko cele grupe.
fn around(group: &[Rect]) -> Rect {
    let mut all = group[0];
    for r in group {
        for k in 0..2 {
            all[0][k] = all[0][k].min(r[0][k]);
            all[1][k] = all[1][k].max(r[1][k]);
        }
    }
    all
}
