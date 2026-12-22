//! Dva kraja: deo puta raste napred dok ima goriva, a unazad kad nema.
//! Vreme O(n), dodatna memorija O(1).

pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {
    let n = gas.len();
    // Deo puta ide od `start` preko kraja niza do `end`, bez `end`.
    // Počinje kao samo poslednja stanica.
    let mut start = n - 1;
    let mut end = 0;
    let mut tank = gas[start] - cost[start];

    while end < start {
        if tank >= 0 {
            // Ima goriva: put se produži napred za jednu stanicu.
            tank += gas[end] - cost[end];
            end += 1;
        } else {
            // Nema: početak se pomeri unazad, pa ta stanica donese svoje.
            start -= 1;
            tank += gas[start] - cost[start];
        }
    }
    // Deo je sada ceo krug, a `tank` je ukupan višak goriva.
    if tank >= 0 { start as i32 } else { -1 }
}
