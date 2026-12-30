//! Od svake obale kreni uzbrdo i označi sve do čega se stigne. Odgovor su
//! polja sa obe oznake.
//! Vreme O(m · n), dodatna memorija O(m · n).

pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    const PACIFIC: u8 = 1;
    const ATLANTIC: u8 = 2;

    fn climb(
        height: &[i32],
        reach: &mut [u8],
        width: usize,
        coast: Vec<u32>, // odavde se kreće
        sea: u8,
    ) {
        // Na steku su polja čiji susedi još nisu pogledani.
        let mut stack = coast;
        for &at in &stack {
            reach[at as usize] |= sea;
        }
        while let Some(at) = stack.pop() {
            let at = at as usize;
            for next in [at - width, at + width, at - 1, at + 1] {
                // Uzbrdo ili po ravnom, i samo ako ovaj okean tu još
                // nije stigao. Okvir je niži od svega, pa otpada sam.
                if height[next] >= height[at] && reach[next] & sea == 0 {
                    // Prvo oznaka, pa stek: nijedno polje ne uđe dvaput.
                    reach[next] |= sea;
                    stack.push(next as u32);
                }
            }
        }
    }

    let (rows, cols) = (heights.len(), heights[0].len());
    // Tabela u jednom nizu, sa okvirom visine -1. Desno od poslednje
    // kolone stoji okvir narednog reda, pa je dovoljna jedna kolona.
    let width = cols + 1;
    let mut height = vec![-1; (rows + 2) * width + 1];
    for (r, row) in heights.iter().enumerate() {
        let start = (r + 1) * width + 1;
        height[start..start + cols].copy_from_slice(row);
    }
    let mut reach = vec![0; height.len()];
    let place = |r: usize, c: usize| ((r + 1) * width + c + 1) as u32;

    // Gornji red i leva kolona, bez ponovljenog ugla.
    let top = (0..cols).map(|c| place(0, c));
    let left = (1..rows).map(|r| place(r, 0));
    let coast = top.chain(left).collect();
    climb(&height, &mut reach, width, coast, PACIFIC);
    // Donji red i desna kolona.
    let bottom = (0..cols).map(|c| place(rows - 1, c));
    let right = (0..rows - 1).map(|r| place(r, cols - 1));
    let coast = bottom.chain(right).collect();
    climb(&height, &mut reach, width, coast, ATLANTIC);

    let mut answer = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if reach[place(r, c) as usize] == PACIFIC | ATLANTIC {
                answer.push(vec![r as i32, c as i32]);
            }
        }
    }
    answer
}
