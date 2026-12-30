//! Sistem jednačina rešen unapred: deset oduzimanja, bez ijedne reči.

pub fn original_digits(s: String) -> String {
    let mut counts = [0; 26];
    for letter in s.bytes() {
        counts[usize::from(letter - b'a')] += 1;
    }
    let of = |letter: u8| counts[usize::from(letter - b'a')];

    let mut times = [0; 10];
    // z, w, u, x i g ima samo po jedna reč
    times[0] = of(b'z');
    times[2] = of(b'w');
    times[4] = of(b'u');
    times[6] = of(b'x');
    times[8] = of(b'g');
    // po dve reči: three i eight, five i four, seven i six
    times[3] = of(b'h') - times[8];
    times[5] = of(b'f') - times[4];
    times[7] = of(b's') - times[6];
    // po četiri reči, od kojih su tri već poznate
    times[1] = of(b'o') - times[0] - times[2] - times[4];
    times[9] = of(b'i') - times[5] - times[6] - times[8];

    let mut digits = Vec::new();
    for (digit, many) in (b'0'..).zip(times) {
        // dopiši cifru onoliko puta koliko se javlja
        digits.resize(digits.len() + many, digit);
    }
    String::from_utf8(digits).unwrap()
}
