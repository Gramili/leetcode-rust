//! Turnir: ispada se u parovima, pa pobednik ima bar log2 n odgovora koje
//! u proveri ne treba ponovo tražiti.

/// Najviše 3(n − 1) − ⌊log2 n⌋ poziva, uz O(n) memorije.
pub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {
    // Red u koji pobednik svakog para staje na kraj.
    let mut line: Vec<i32> = (0..n).collect();
    let mut at = 0;
    while at + 1 < line.len() {
        let (a, b) = (line[at], line[at + 1]);
        line.push(if knows(a, b) { b } else { a });
        at += 2;
    }
    let winner = line[at];

    // Par ostaje zapisan u redu, pa se vidi šta je pobednik već odigrao:
    // (za njega se zna da ne zna, za njega se zna da ga znaju).
    let mut told = vec![(false, false); n as usize];
    for pair in line.chunks_exact(2) {
        if pair[0] == winner {
            told[pair[1] as usize].0 = true;
        } else if pair[1] == winner {
            told[pair[0] as usize].1 = true;
        }
    }

    let confirmed = (0..n).filter(|&other| other != winner).all(|other| {
        let (stranger, fan) = told[other as usize];
        (stranger || !knows(winner, other)) && (fan || knows(other, winner))
    });
    if confirmed { winner } else { -1 }
}
