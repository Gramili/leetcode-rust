//! Stek otvorenih spiskova: zagrada otvara nov, a zatvorena ga dodaje u
//! onaj oko njega. Vreme O(n), dodatna memorija O(d), bez rekurzije.

use leetcode_types::NestedInteger;

pub fn deserialize(s: String) -> NestedInteger {
    let bytes = s.as_bytes();
    // Spiskovi oko tekućeg, započeti a nezavršeni; najbliži je na vrhu.
    let mut outer: Vec<Vec<NestedInteger>> = Vec::new();
    // Stavke spiska koji se upravo čita. Na početku je to pomoćni spisak
    // oko celog teksta, i u njemu će na kraju biti tačno jedna stavka.
    let mut current = Vec::new();
    let mut at = 0;
    while at < bytes.len() {
        match bytes[at] {
            b'[' => {
                // Započeti ide na stek, a tekući je opet prazan.
                outer.push(std::mem::take(&mut current));
                at += 1;
            }
            b']' => {
                // Vrati se u spoljni, i u njega dodaj upravo završeni.
                let around = outer.pop().unwrap();
                let done = std::mem::replace(&mut current, around);
                current.push(NestedInteger::List(done));
                at += 1;
            }
            b',' => at += 1,
            _ => {
                // Broj ide do zareza, do zagrade ili do kraja teksta.
                let start = at;
                while at < bytes.len() && !matches!(bytes[at], b',' | b']') {
                    at += 1;
                }
                let number = s[start..at].parse().unwrap();
                current.push(NestedInteger::Int(number));
            }
        }
    }
    current.pop().unwrap()
}
