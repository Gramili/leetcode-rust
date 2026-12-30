//! Gomila slobodnih slova i red onih koja čekaju da prođe razmak.
use std::collections::{BinaryHeap, VecDeque};

/// Svako slovo je u svakom trenutku ili u gomili ili u redu.
pub fn rearrange_string(s: String, k: i32) -> String {
    if k <= 1 {
        // susedi smeju da budu isti, pa nema šta da se premešta
        return s;
    }
    let mut count = [0_u32; 26];
    for b in s.bytes() {
        count[(b - b'a') as usize] += 1;
    }
    // par (koliko je ostalo, slovo): na vrhu je slovo kog ima najviše
    let mut free: BinaryHeap<(u32, u8)> = (b'a'..=b'z')
        .zip(count)
        .filter(|&(_, left)| left > 0)
        .map(|(letter, left)| (left, letter))
        .collect();
    let mut waiting = VecDeque::new();
    let mut answer = String::with_capacity(s.len());
    while let Some((left, letter)) = free.pop() {
        answer.push(letter as char);
        // čeka i potrošeno slovo, da bi red merio korake
        waiting.push_back((left - 1, letter));
        if waiting.len() == k as usize {
            // prvo u redu je upisano pre k - 1 koraka: u sledećem sme
            let back = waiting.pop_front().unwrap();
            if back.0 > 0 {
                free.push(back);
            }
        }
    }
    // gomila se ispraznila pre kraja: neko slovo je ostalo da čeka
    if answer.len() == s.len() {
        answer
    } else {
        String::new()
    }
}
