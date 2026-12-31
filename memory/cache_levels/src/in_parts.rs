/// Cela keš linija: broj, i naziv koji račun ne dira.
#[repr(align(64))]
pub struct Item {
    pub value: u64,
    pub name: [u8; 56],
}

pub fn build(n: usize) -> Vec<Item> {
    let new = |value| Item {
        value,
        name: [b'-'; 56],
    };
    (0..n as u64).map(new).collect()
}

/// Svaki član prođe kroz `rounds` koraka računa.
pub fn process(items: &mut [Item], size: usize, rounds: usize) {
    for part in items.chunks_mut(size) {
        // Svi koraci nad ovim delom, pa tek onda sledeći.
        for _round in 0..rounds {
            for item in part.iter_mut() {
                item.value = item.value.wrapping_mul(3) + 1;
            }
        }
    }
}

pub fn run(n: usize) -> u64 {
    let mut items = build(n);
    process(&mut items, 2, 2);
    items.iter().map(|item| item.value).sum()
}
