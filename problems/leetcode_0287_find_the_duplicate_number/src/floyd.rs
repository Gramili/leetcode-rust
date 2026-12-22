//! Niz kao lanac: sa mesta i ide se na mesto nums[i], do ulaza u krug.

pub fn find_duplicate(nums: Vec<i32>) -> i32 {
    // Vrednosti su od 1 do n, pa je svaka ispravno mesto u nizu.
    let next = |at: usize| nums[at] as usize;
    // Na mesto 0 ne vodi nijedna, pa je početak sigurno van kruga.
    let (mut slow, mut fast) = (next(0), next(next(0)));
    // Prva faza: brzi pravi dva koraka i stigne sporog u krugu.
    while slow != fast {
        slow = next(slow);
        fast = next(next(fast));
    }
    // Druga faza: jedan od početka, drugi sa mesta susreta.
    let mut start = 0;
    while start != slow {
        start = next(start);
        slow = next(slow);
    }
    // Ulaz u krug: na njega vode dva mesta, dakle dva ista broja.
    start as i32
}
