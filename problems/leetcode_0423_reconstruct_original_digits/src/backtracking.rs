//! Vraćanje unazad: skidaj reč po reč, a kad zapne, vrati poslednju.

pub fn original_digits(s: String) -> String {
    const WORDS: [&str; 10] = [
        "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    ];
    type Letters = [u32; 26];

    fn letters(word: &str) -> Letters {
        let mut counts = [0; 26];
        for letter in word.bytes() {
            counts[usize::from(letter - b'a')] += 1;
        }
        counts
    }

    /// Skida reči za cifre od `from` naviše. Vraća `true` kad ne ostane
    /// nijedno slovo; tada su u `digits` sve cifre, i to uređene.
    fn take(from: usize, needs: &[Letters; 10], left: &mut Letters, digits: &mut String) -> bool {
        if left.iter().all(|&many| many == 0) {
            return true;
        }
        for digit in from..10 {
            let need = &needs[digit];
            if left.iter().zip(need).any(|(have, want)| have < want) {
                continue;
            }
            // reč može da se složi: njena slova odlaze
            left.iter_mut().zip(need).for_each(|(l, n)| *l -= n);
            digits.push(char::from(b'0' + digit as u8));
            // ista cifra sme ponovo, manja više ne
            if take(digit, needs, left, digits) {
                return true;
            }
            // ostatak ne može da se složi: slova se vraćaju
            digits.pop();
            left.iter_mut().zip(need).for_each(|(l, n)| *l += n);
        }
        false
    }

    let needs = WORDS.map(letters);
    let mut left = letters(&s);
    let mut digits = String::new();
    take(0, &needs, &mut left, &mut digits);
    digits
}
