//! Segment tree odozdo naviše: elementi su u donjem redu, a svako polje
//! iznad čuva najmanji od dva ispod sebe.
//! Pravljenje O(n), pitanje O(log n), izmena elementa O(log n).

pub struct Tree {
    /// Koren je polje 1, a deca polja `i` su `2i` i `2i + 1`.
    nodes: Vec<i32>,
    /// Broj listova: prvi stepen dvojke koji nije manji od dužine niza.
    leaves: usize,
}

impl Tree {
    pub fn new(items: &[i32]) -> Self {
        let leaves = items.len().next_power_of_two();
        // Najveća moguća vrednost nikad ne pobedi, pa popunjava višak.
        let mut nodes = vec![i32::MAX; 2 * leaves];
        nodes[leaves..leaves + items.len()].copy_from_slice(items);
        for i in (1..leaves).rev() {
            nodes[i] = nodes[2 * i].min(nodes[2 * i + 1]);
        }
        Self { nodes, leaves }
    }

    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.
    pub fn min(&self, from: usize, to: usize) -> Option<i32> {
        if from >= to {
            return None;
        }
        let (mut lo, mut hi) = (from + self.leaves, to + self.leaves);
        let mut best = i32::MAX;
        while lo < hi {
            // Desno dete: roditelj pokriva i levo, koje nije traženo.
            if lo % 2 == 1 {
                best = best.min(self.nodes[lo]);
                lo += 1;
            }
            // Isto na desnoj ivici, koja je već van opsega.
            if hi % 2 == 1 {
                hi -= 1;
                best = best.min(self.nodes[hi]);
            }
            // Ostatak pokrivaju celi roditelji, jedan red iznad.
            lo /= 2;
            hi /= 2;
        }
        Some(best)
    }
}
