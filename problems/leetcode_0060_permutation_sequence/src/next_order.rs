//! Od prvog redosleda, k - 1 put pređi na sledeći, kao u zadatku 31.
//! Vreme O(n!), dodatna memorija O(n).

pub fn get_permutation(n: i32, k: i32) -> String {
    // Prvi redosled: cifre od 1 do n, od najmanje do najveće.
    let mut digits: Vec<u8> = (b'1'..=b'9').take(n as usize).collect();

    for _ in 1..k {
        // Poslednje mesto iza kog stoji veća cifra. Postoji, jer
        // zadatak garantuje da k nije veće od broja redosleda.
        let rise = digits.windows(2).rposition(|pair| pair[0] < pair[1]);
        let i = rise.expect("k je najviše n!");

        // Najmanja veća cifra iz repa dolazi na mesto i, a rep se obrne.
        let j = digits.iter().rposition(|&d| d > digits[i]).unwrap();
        digits.swap(i, j);
        digits[i + 1..].reverse();
    }

    digits.into_iter().map(char::from).collect()
}
