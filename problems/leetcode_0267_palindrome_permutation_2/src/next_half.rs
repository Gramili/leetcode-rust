//! Samo leva polovina: njeni redosledi po abecedi, a desna je ogledalo.

pub fn generate_palindromes(s: String) -> Vec<String> {
    let n = s.len();
    let half = n / 2;
    let mut word = vec![0; n];

    // Maska iz zadatka 266: bit je 1 dok slovo čeka svoj par.
    let (mut odd, mut placed) = (0_u32, 0);
    for letter in s.bytes() {
        let bit = 1 << (letter - b'a');
        odd ^= bit;
        if odd & bit == 0 {
            word[placed] = letter; // par je potpun: jedno slovo ide levo
            placed += 1;
        }
    }
    match odd.count_ones() {
        0 => {}
        1 => word[half] = b'a' + odd.trailing_zeros() as u8,
        _ => return Vec::new(), // dva slova bi htela isto mesto
    }

    // Uređena leva polovina je njen prvi redosled po abecedi.
    word[..half].sort_unstable();

    // Unapred izračunat broj palindroma: (n/2)! podeljeno faktorijelom
    // broja ponavljanja svakog slova, množeći i deleći naizmenično.
    let (mut total, mut seen) = (1, 0);
    for group in word[..half].chunk_by(|a, b| a == b) {
        for k in 1..=group.len() {
            seen += 1;
            total = total * seen / k;
        }
    }

    let mut found = Vec::with_capacity(total);
    loop {
        // Desna polovina je leva, čitana unazad.
        for i in 0..half {
            word[n - 1 - i] = word[i];
        }
        found.push(String::from_utf8(word.clone()).expect("samo slova"));

        // Sledeći redosled leve polovine, korakom iz zadatka 31.
        let left = &mut word[..half];
        let rise = left.windows(2).rposition(|pair| pair[0] < pair[1]);
        let Some(i) = rise else {
            return found; // polovina ne raste nigde: to je bio poslednji
        };
        let j = left.iter().rposition(|&x| x > left[i]).unwrap();
        left.swap(i, j);
        left[i + 1..].reverse();
    }
}
