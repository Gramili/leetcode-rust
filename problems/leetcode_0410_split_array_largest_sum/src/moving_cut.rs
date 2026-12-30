//! Ista tabela, ali rez samo klizi udesno i nikad se ne vraća.

use std::mem;

/// Za duži početak niza najbolji rez nije levo od prethodnog.
pub fn split_array(nums: Vec<i32>, k: i32) -> i32 {
    let n = nums.len();
    let mut sums = vec![0; n + 1];
    for (i, &x) in nums.iter().enumerate() {
        sums[i + 1] = sums[i] + x;
    }
    let mut best = sums.clone();
    let mut next = vec![0; n + 1];
    for parts in 2..=k as usize {
        let first = parts - 1;
        let mut cut = first;
        for end in parts..=n {
            // dok je ono ispred reza lakše od poslednjeg dela, rez udesno
            while best[cut] < sums[end] - sums[cut] {
                cut += 1;
            }
            // ovde je teži početak, a jedno mesto ranije poslednji deo
            next[end] = best[cut];
            if cut > first {
                next[end] = next[end].min(sums[end] - sums[cut - 1]);
            }
        }
        // novi red postaje prethodni, bez prepisivanja
        mem::swap(&mut best, &mut next);
    }
    best[n]
}
