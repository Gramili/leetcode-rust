//! Mreža ćelija: pravougaonik je upisan u svaku ćeliju koju dodiruje.
//! Dodavanje O(broj ćelija ispod njega), pitanje najgore O(n · ćelije).

/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.
pub type Rect = [[u32; 2]; 2];

#[derive(Clone)]
pub struct Grid {
    rects: Vec<Rect>,
    /// Ćelije red po red, svaka sa brojevima pravougaonika.
    cells: Vec<Vec<u32>>,
    /// U redu ima 2^across ćelija, a stranica ćelije je 2^shift.
    across: u32,
    shift: u32,
}

impl Grid {
    /// Mapa je 2^bits × 2^bits.
    pub fn new(rects: &[Rect], bits: u32, shift: u32) -> Self {
        let across = bits - shift;
        let mut grid = Self {
            rects: Vec::with_capacity(rects.len()),
            cells: vec![Vec::new(); 1 << (2 * across)],
            across,
            shift,
        };
        for rect in rects {
            grid.add(*rect);
        }
        grid
    }

    /// Kolona i red ćelije; preko ivice mape važi poslednja.
    fn cell(&self, point: [u32; 2]) -> [u32; 2] {
        point.map(|x| (x >> self.shift).min((1 << self.across) - 1))
    }

    pub fn add(&mut self, rect: Rect) {
        let id = self.rects.len() as u32;
        self.rects.push(rect);
        let [from, to] = rect.map(|corner| self.cell(corner));
        for row in from[1]..=to[1] {
            for col in from[0]..=to[0] {
                // Dugačak pravougaonik ostavlja mnogo kopija svog broja.
                self.cells[((row << self.across) + col) as usize].push(id);
            }
        }
    }

    /// Brojevi pravougaonika koji dodiruju `window`.
    pub fn touching(&self, window: &Rect) -> Vec<u32> {
        let mut out = Vec::new();
        let [from, to] = window.map(|corner| self.cell(corner));
        for row in from[1]..=to[1] {
            for col in from[0]..=to[0] {
                let at = (row << self.across) + col;
                for &id in &self.cells[at as usize] {
                    let rect = &self.rects[id as usize];
                    if !touch(rect, window) {
                        continue;
                    }
                    // Isti broj je u više ćelija, a javlja se samo iz one
                    // u kojoj počinje zajednički deo.
                    let low = [0, 1].map(|k| rect[0][k].max(window[0][k]));
                    if self.cell(low) == [col, row] {
                        out.push(id);
                    }
                }
            }
        }
        out
    }
}

/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.
fn touch(a: &Rect, b: &Rect) -> bool {
    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])
}
