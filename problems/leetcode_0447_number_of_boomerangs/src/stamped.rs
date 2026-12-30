//! Jedna tabela za sve tačke: polje nosi pečat vrha za koji važi.
//! Vreme O(n²), dodatna memorija O(n). Ovo je izabrano rešenje.

pub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {
    /// Koliko je tačaka na rastojanju `distance` od vrha `owner`.
    #[derive(Clone, Copy)]
    struct Slot {
        owner: u32,
        distance: i32,
        count: i32,
    }
    // Nijedan vrh nema ovaj broj, pa je svako polje na početku zastarelo.
    const NOBODY: u32 = u32::MAX;

    let points: Vec<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();
    // Bar dvostruko više polja nego tačaka: slobodno polje uvek postoji.
    let size = (2 * points.len()).next_power_of_two();
    let empty = Slot {
        owner: NOBODY,
        distance: 0,
        count: 0,
    };
    let mut table = vec![empty; size];
    // Množenje izmeša bitove, a najbolji su gornji: oni biraju polje.
    let shift = 32 - size.trailing_zeros();
    let place = |d: i32| (d as u32).wrapping_mul(0x9E37_79B1) >> shift;

    let mut answer = 0;
    for (tip, &(x, y)) in (0..).zip(&points) {
        for &(a, b) in &points {
            let (dx, dy) = (a - x, b - y);
            let distance = dx * dx + dy * dy;
            let mut at = place(distance) as usize;
            loop {
                let slot = &mut table[at];
                // Tuđ pečat znači da je polje ostalo od ranijeg vrha.
                if slot.owner != tip {
                    (slot.owner, slot.distance, slot.count) = (tip, distance, 1);
                    break;
                }
                if slot.distance == distance {
                    // Sa svakom ranijom na istom rastojanju po dve trojke.
                    answer += 2 * slot.count;
                    slot.count += 1;
                    break;
                }
                // Zauzeto drugim rastojanjem: probaj sledeće polje.
                at = (at + 1) & (size - 1);
            }
        }
    }
    answer
}
