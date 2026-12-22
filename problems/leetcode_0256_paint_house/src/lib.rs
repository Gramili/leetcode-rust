//! LeetCode 256: Paint House.
//! https://leetcode.com/problems/paint-house/
//!
//! Kuće stoje u redu, i svaka se boji u crveno, plavo ili zeleno, po svojim
//! cenama. Susedne ne smeju da budu iste boje. Vrati najmanju ukupnu cenu.
//! Kuća ima od 1 do 100, a svaka cena je od 1 do 20.

pub mod brute_force;
pub mod table;
pub mod three_sums;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::min_cost),
    ("table", table::min_cost),
    ("three_sums", three_sums::min_cost),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(costs: &[[i32; 3]], expected: i32) {
        for (name, solve) in SOLUTIONS {
            // gruba sila za sto kuća ne bi stigla do kraja
            if name == "brute_force" && costs.len() > 15 {
                continue;
            }
            let input = costs.iter().map(|house| house.to_vec()).collect();
            assert_eq!(solve(input), expected, "{name}: {costs:?}");
        }
    }

    /// Nezavisan uzor: svih 3^n bojenja, pa odbacivanje neispravnih.
    fn expected(costs: &[[i32; 3]]) -> i32 {
        let all = 3_usize.pow(costs.len() as u32);
        (0..all)
            .filter_map(|mut code| {
                let mut colors = Vec::new();
                for _ in costs {
                    colors.push(code % 3);
                    code /= 3;
                }
                let allowed = colors.windows(2).all(|w| w[0] != w[1]);
                allowed.then(|| costs.iter().zip(&colors).map(|(h, &c)| h[c]).sum())
            })
            .min()
            .unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check(&[[17, 2, 17], [16, 16, 5], [14, 3, 19]], 10);
        check(&[[7, 6, 2]], 2);
    }

    #[test]
    fn greedy_traps_and_borders() {
        // u svakoj kući najjeftinija dozvoljena boja daje 20
        check(&[[7, 2, 9], [6, 1, 8], [3, 9, 5], [4, 6, 2], [8, 3, 5]], 16);
        check(&[[1, 2, 20], [1, 20, 20]], 3);
        check(&[[20, 20, 20]], 20);
        // sve isto: boje se samo smenjuju
        check(&[[5, 5, 5]; 8], 40);
        // ista jeftina boja svuda: svaka druga kuća mora da odstupi
        check(&[[1, 20, 20]; 5], 43);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..5_000 {
            let n = 1 + below(7) as usize;
            let top = 1 + below(20);
            let costs: Vec<[i32; 3]> = (0..n)
                .map(|_| std::array::from_fn(|_| 1 + below(top) as i32))
                .collect();
            check(&costs, expected(&costs));
        }
    }

    /// Najviše kuća; skupa boja ne sme nigde da bude izabrana bez potrebe.
    #[test]
    fn longest() {
        check(&[[20, 20, 20]; 100], 2_000);
        let costs: Vec<[i32; 3]> = (0..100)
            .map(|i| if i % 2 == 0 { [1, 20, 20] } else { [20, 1, 20] })
            .collect();
        check(&costs, 100);
        check(&[[1, 20, 20]; 100], 50 + 50 * 20);
    }
}
