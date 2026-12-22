//! Povezane oblasti u mreži polja (ostrva na mapi, mrlje na slici, spojene
//! ćelije), i šta je povezano sa ivicom ili izlazom.
//!
//! Mreža je jedan niz red po red, širine `width`. Susedi su gore, dole,
//! levo i desno; dijagonala nije susedstvo. Nigde nema rekurzije, pa ni
//! velika oblast ne može da prepuni stack.

/// Indeksi suseda polja `at` u mreži `len / width` puta `width`.
/// Niz, a ne iterator: tako se ceo prevede u mestu poziva.
#[inline(always)]
fn neighbors(at: usize, width: usize, len: usize) -> [Option<usize>; 4] {
    let (row, col) = (at / width, at % width);
    let up = (row > 0).then(|| at - width);
    let down = (at + width < len).then_some(at + width);
    let left = (col > 0).then(|| at - 1);
    let right = (col + 1 < width).then_some(at + 1);
    [up, down, left, right]
}

/// Sva polja koja `open` prihvata, a do kojih se iz nekog od `starts` stiže
/// kroz prihvaćena polja. Svi počeci idu na stek odjednom, pa se svako polje
/// obradi jednom: O(broj polja), bez obzira na broj početaka.
pub fn reachable_from<T>(
    cells: &[T],
    width: usize,
    open: impl Fn(&T) -> bool,
    starts: impl IntoIterator<Item = usize>,
) -> Vec<bool> {
    let mut seen = vec![false; cells.len()];
    let mut stack = Vec::new();
    for at in starts {
        if !seen[at] && open(&cells[at]) {
            seen[at] = true;
            stack.push(at);
        }
    }
    while let Some(at) = stack.pop() {
        for next in neighbors(at, width, cells.len()).into_iter().flatten() {
            // Oznaka pri stavljanju na stek: polje ne ulazi dvaput.
            if !seen[next] && open(&cells[next]) {
                seen[next] = true;
                stack.push(next);
            }
        }
    }
    seen
}

/// Polja na ivici mreže, svako jednom: gornji i donji red, pa prvo i
/// poslednje polje svakog reda između njih.
pub fn edge_cells(len: usize, width: usize) -> impl Iterator<Item = usize> {
    let height = len.checked_div(width).unwrap_or(0);
    let top = 0..width.min(len);
    let bottom = if height > 1 { len - width..len } else { 0..0 };
    let sides = (1..height.saturating_sub(1)).flat_map(move |row| {
        let first = row * width;
        // Kod mreže široke jedno polje, prvo i poslednje su isto polje.
        std::iter::once(first).chain((width > 1).then_some(first + width - 1))
    });
    top.chain(bottom).chain(sides)
}

/// Prihvaćena polja povezana sa ivicom (zadatak 130). Ostala prihvaćena
/// polja su zatvorena: jezera, rupe, oblasti bez izlaza.
pub fn touching_edge<T>(cells: &[T], width: usize, open: impl Fn(&T) -> bool) -> Vec<bool> {
    reachable_from(cells, width, open, edge_cells(cells.len(), width))
}

/// Svakoj oblasti broj od 1 naviše, ostalim poljima 0. Vraća oznake i broj
/// oblasti. Veličina oblasti `k` je broj oznaka jednakih `k`.
pub fn label_areas<T>(cells: &[T], width: usize, open: impl Fn(&T) -> bool) -> (Vec<u32>, u32) {
    let mut label = vec![0; cells.len()];
    let (mut count, mut stack) = (0, Vec::new());
    for first in 0..cells.len() {
        if label[first] != 0 || !open(&cells[first]) {
            continue;
        }
        count += 1;
        label[first] = count;
        stack.push(first);
        while let Some(at) = stack.pop() {
            for next in neighbors(at, width, cells.len()).into_iter().flatten() {
                if label[next] == 0 && open(&cells[next]) {
                    label[next] = count;
                    stack.push(next);
                }
            }
        }
    }
    (label, count)
}

/// Disjunktni skupovi, za veze koje stižu jedna po jedna (nov put, nova
/// spojena ćelija) uz pitanje „jesu li ova dva povezana“ između njih.
pub struct DisjointSets {
    parent: Vec<u32>,
    size: Vec<u32>,
}

impl DisjointSets {
    pub fn new(n: usize) -> Self {
        Self {
            parent: (0..n as u32).collect(),
            size: vec![1; n],
        }
    }

    /// Predstavnik skupa. Usput skraćuje put (svaki čvor pokazuje na
    /// dedu), pa lanci ostaju kratki bez rekurzije.
    pub fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] as usize != x {
            let up = self.parent[x] as usize;
            self.parent[x] = self.parent[up];
            x = up;
        }
        x
    }

    /// Spaja skupove; manji ide pod veći. Vraća `false` ako su već bili
    /// jedan skup.
    pub fn union(&mut self, a: usize, b: usize) -> bool {
        let (mut a, mut b) = (self.find(a), self.find(b));
        if a == b {
            return false;
        }
        if self.size[a] < self.size[b] {
            std::mem::swap(&mut a, &mut b);
        }
        self.parent[b] = a as u32;
        self.size[a] += self.size[b];
        true
    }

    /// Broj članova skupa kome `x` pripada.
    pub fn size_of(&mut self, x: usize) -> usize {
        let root = self.find(x);
        self.size[root] as usize
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn grid(rows: &[&str]) -> (Vec<u8>, usize) {
        (rows.concat().into_bytes(), rows[0].len())
    }

    #[test]
    fn closes_inner_areas() {
        let (cells, width) = grid(&["XXXX", "XOOX", "XXOX", "XOXX"]);
        let edge = touching_edge(&cells, width, |&c| c == b'O');
        // Samo O u donjem redu dodiruje ivicu.
        let open_edge: Vec<usize> = (0..cells.len()).filter(|&i| edge[i]).collect();
        assert_eq!(open_edge, vec![13]);
        let (_, count) = label_areas(&cells, width, |&c| c == b'O');
        assert_eq!(count, 2);
        // Dijagonala ne spaja.
        let (cells, width) = grid(&["OX", "XO"]);
        assert_eq!(label_areas(&cells, width, |&c| c == b'O').1, 2);
        assert!(touching_edge::<u8>(&[], 0, |_| true).is_empty());
        for (len, width) in [(1, 1), (5, 1), (5, 5), (12, 4), (12, 3), (25, 5)] {
            let mut got: Vec<usize> = edge_cells(len, width).collect();
            got.sort_unstable();
            let height = len / width;
            let want: Vec<usize> = (0..len)
                .filter(|&i| {
                    let (r, c) = (i / width, i % width);
                    r == 0 || r + 1 == height || c == 0 || c + 1 == width
                })
                .collect();
            assert_eq!(got, want);
        }
    }

    #[test]
    fn sets_agree_with_labels() {
        let mut seed = 0x2545_F491_4F6C_DD1D_u64;
        for (height, width) in [(1, 1), (1, 7), (5, 1), (6, 9), (20, 20)] {
            let cells: Vec<bool> = (0..height * width)
                .map(|_| {
                    seed ^= seed << 13;
                    seed ^= seed >> 7;
                    seed ^= seed << 17;
                    seed % 5 < 3
                })
                .collect();
            let (label, count) = label_areas(&cells, width, |&c| c);
            let mut sets = DisjointSets::new(cells.len());
            let mut areas = cells.iter().filter(|&&c| c).count();
            for at in 0..cells.len() {
                for next in neighbors(at, width, cells.len()).into_iter().flatten() {
                    if cells[at] && cells[next] && sets.union(at, next) {
                        areas -= 1;
                    }
                }
            }
            assert_eq!(areas, count as usize);
            for a in 0..cells.len() {
                for b in 0..cells.len() {
                    if cells[a] && cells[b] {
                        assert_eq!(label[a] == label[b], sets.find(a) == sets.find(b));
                    }
                }
                if cells[a] {
                    let size = label.iter().filter(|&&l| l == label[a]).count();
                    assert_eq!(sets.size_of(a), size);
                }
            }
        }
    }
}
