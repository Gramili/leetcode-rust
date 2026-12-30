//! Stablo bitova: za svaki broj siđi granom suprotnog bita kad god postoji.

pub fn find_maximum_xor(nums: Vec<i32>) -> i32 {
    // Brojevi su nenegativni, pa je najviši mogući bit 30.
    const TOP: i32 = 30;
    // Svi čvorovi su u jednom nizu, a veza je redni broj čvora. Nula
    // znači „nema ga“: na mestu 0 je koren, a on nije ničije dete.
    let mut nodes = vec![[0_u32; 2]];
    for &x in &nums {
        let mut at = 0;
        for bit in (0..=TOP).rev() {
            let side = (x >> bit & 1) as usize;
            if nodes[at][side] == 0 {
                // nov čvor ide na kraj, pa mu je broj sadašnja dužina
                nodes[at][side] = nodes.len() as u32;
                nodes.push([0; 2]);
            }
            at = nodes[at][side] as usize;
        }
    }

    let mut best = 0;
    for &x in &nums {
        let (mut at, mut value) = (0, 0);
        for bit in (0..=TOP).rev() {
            let side = (x >> bit & 1) as usize;
            let opposite = nodes[at][1 - side];
            if opposite != 0 {
                // neki broj se ovde razlikuje: bit odgovora je 1
                value |= 1 << bit;
                at = opposite as usize;
            } else {
                // Grana sa istim bitom sigurno postoji: svaki čvor
                // iznad dna ima bar jedno dete.
                at = nodes[at][side] as usize;
            }
        }
        best = best.max(value);
    }
    best
}
