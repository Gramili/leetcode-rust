//! Kopija i izbor: opseg se prepiše sa strane, pa se u kopiji nađe k-ti.
//! Pravljenje O(n), pitanje O(n) u opsegu, i toliko privremene memorije.

pub struct Copy {
    items: Vec<u32>,
}

impl Copy {
    pub fn new(items: &[u32]) -> Self {
        Self {
            items: items.to_vec(),
        }
    }

    /// k-ti najmanji od `from` do `to`, bez `to`. Najmanji je za `k = 0`.
    pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {
        // Bez kopije bi izbor ispremeštao sam niz i pokvario mesta.
        let mut part = self.items[from..to].to_vec();
        if k >= part.len() {
            return None;
        }
        // Ne uređuje sve: na mesto k dovede onog ko tu pripada.
        let (_, found, _) = part.select_nth_unstable(k);
        Some(*found)
    }

    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.
    pub fn below(&self, from: usize, to: usize, x: u32) -> usize {
        self.items[from..to].iter().filter(|v| **v < x).count()
    }
}
