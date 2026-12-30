//! Računanje: broj na mestu zavisi samo od slova D odmah iza i ispred njega.

pub fn find_permutation(s: String) -> Vec<i32> {
    let signs = s.as_bytes();
    let mut answer = vec![0; signs.len() + 1];
    // Zdesna: koliko slova D zaredom počinje na ovom mestu.
    let mut after = 0;
    for (slot, &sign) in answer.iter_mut().zip(signs).rev() {
        after = if sign == b'D' { after + 1 } else { 0 };
        *slot = after;
    }
    // Sleva: koliko ih se završava tik ispred. Mesto se broji od 1.
    let mut before = 0;
    for ((slot, place), &sign) in answer.iter_mut().zip(1..).zip(signs) {
        *slot += place - before;
        before = if sign == b'D' { before + 1 } else { 0 };
    }
    // Poslednje mesto nema svoje slovo, pa iza njega nema ni slova D.
    answer[signs.len()] = signs.len() as i32 + 1 - before;
    answer
}
