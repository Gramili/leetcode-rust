//! Višak se briše znak po znak, uvek iz niza kome najmanje fali do uštede.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn strong_password_checker(password: String) -> i32 {
    let bytes = password.as_bytes();
    let has = |kind: fn(&u8) -> bool| bytes.iter().any(kind);
    let kinds = [
        has(u8::is_ascii_lowercase),
        has(u8::is_ascii_uppercase),
        has(u8::is_ascii_digit),
    ];
    let missing = kinds.iter().filter(|found| !**found).count();

    // Prekratka: ubačeni znakovi usput donose vrste i prekidaju niz.
    if bytes.len() < 6 {
        return missing.max(6 - bytes.len()) as i32;
    }

    // Na vrhu je niz sa najmanjim ostatkom pri deljenju sa 3.
    let same = bytes.chunk_by(|a, b| a == b).map(<[u8]>::len);
    let long = same.filter(|&run| run >= 3);
    let mut runs: BinaryHeap<_> = long.map(|run| Reverse((run % 3, run))).collect();

    let excess = bytes.len().saturating_sub(20);
    for _ in 0..excess {
        // Kad dugih nizova više nema, briše se bilo šta, bez uštede.
        let Some(Reverse((_, run))) = runs.pop() else {
            break;
        };
        let left = run - 1;
        if left >= 3 {
            runs.push(Reverse((left % 3, left)));
        }
    }

    // Preostali nizovi se prekidaju zamenom svakog trećeg znaka.
    let replace: usize = runs.iter().map(|Reverse((_, run))| run / 3).sum();
    (excess + missing.max(replace)) as i32
}
