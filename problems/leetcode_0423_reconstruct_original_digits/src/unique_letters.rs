//! Skidanje po jedinstvenom slovu: broj slova je odmah i broj cifara.

pub fn original_digits(s: String) -> String {
    // Cifra, njeno slovo i njena reč. U času kad cifra dođe na red, to
    // slovo nema nijedna od preostalih reči.
    const STEPS: [(usize, u8, &str); 10] = [
        (0, b'z', "zero"),
        (2, b'w', "two"),
        (4, b'u', "four"),
        (6, b'x', "six"),
        (8, b'g', "eight"),
        // od ovih reči svaka je morala da sačeka neku iznad sebe
        (3, b'h', "three"),
        (5, b'f', "five"),
        (7, b's', "seven"),
        (1, b'o', "one"),
        (9, b'i', "nine"),
    ];
    let slot = |letter: u8| usize::from(letter - b'a');

    let mut left = [0; 26];
    for letter in s.bytes() {
        left[slot(letter)] += 1;
    }

    let mut times = [0; 10];
    for (digit, own, word) in STEPS {
        // koliko je ostalo njenog slova, toliko puta se javlja i reč
        let many = left[slot(own)];
        times[digit] = many;
        // sve njene reči odlaze odjednom, sa svim svojim slovima
        for letter in word.bytes() {
            left[slot(letter)] -= many;
        }
    }

    let mut digits = Vec::new();
    for (digit, many) in (b'0'..).zip(times) {
        // dopiši cifru onoliko puta koliko se javlja
        digits.resize(digits.len() + many, digit);
    }
    String::from_utf8(digits).unwrap()
}
