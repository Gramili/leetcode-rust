//! Prolaz kroz sve pravougaonike: ništa se ne pravi unapred.
//! Dodavanje O(1), pitanje O(n).

/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.
pub type Rect = [[u32; 2]; 2];

#[derive(Clone)]
pub struct Scan {
    rects: Vec<Rect>,
}

impl Scan {
    pub fn new(rects: &[Rect]) -> Self {
        let rects = rects.to_vec();
        Self { rects }
    }

    pub fn add(&mut self, rect: Rect) {
        self.rects.push(rect);
    }

    /// Brojevi pravougaonika koji dodiruju `window`.
    pub fn touching(&self, window: &Rect) -> Vec<u32> {
        let mut out = Vec::new();
        for (id, rect) in (0..).zip(&self.rects) {
            if touch(rect, window) {
                out.push(id);
            }
        }
        out
    }
}

/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.
fn touch(a: &Rect, b: &Rect) -> bool {
    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])
}
