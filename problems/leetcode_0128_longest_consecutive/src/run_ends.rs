//! Mapa pamti dužinu niza na njegova dva kraja; nov broj spaja levi i desni.
//! Vreme O(n) u proseku, dodatna memorija O(n).

use std::collections::HashMap;

pub fn longest_consecutive(nums: Vec<i32>) -> i32 {
    // Za svaki viđen broj postoji ključ, ali je vrednost tačna samo
    // na krajevima nizova. Samo ona se i čitaju.
    let mut length: HashMap<i32, i32> = HashMap::with_capacity(nums.len());
    let mut best = 0;
    for x in nums {
        // Ponovljen broj je već u nekom nizu.
        if length.contains_key(&x) {
            continue;
        }
        // x - 1 je desni kraj niza sa leve strane, a x + 1 levi kraj
        // niza sa desne. Unutrašnjih nema: tamo bi bio i x.
        let left = length.get(&(x - 1)).copied().unwrap_or(0);
        let right = length.get(&(x + 1)).copied().unwrap_or(0);
        let joined = left + 1 + right;
        length.insert(x, joined);
        // Novi krajevi spojenog niza dobijaju njegovu dužinu.
        length.insert(x - left, joined);
        length.insert(x + right, joined);
        best = best.max(joined);
    }
    best
}
