//! Kotrljajući heš: početak i isti početak unazad kao dva broja.

/// Dva broja se produžavaju slovo po slovo. Kad su jednaka, početak je
/// verovatno palindrom. Najduži takav se na kraju proveri slovima.
pub fn shortest_palindrome(s: String) -> String {
    const BASE: u64 = 131;
    const MOD: u64 = (1 << 61) - 1; // prost broj
    let times = |a: u64, b: u64| {
        let product = u128::from(a) * u128::from(b);
        // 2⁶¹ daje ostatak 1, pa se gornji bitovi samo dodaju donjim
        let sum = (product as u64 & MOD) + (product >> 61) as u64;
        if sum >= MOD { sum - MOD } else { sum }
    };
    let plus = |a: u64, b: u64| if a + b >= MOD { a + b - MOD } else { a + b };
    let bytes = s.as_bytes();

    /// Pravi sudija: poredi slova, pa ne može da pogreši.
    fn is_palindrome(part: &[u8]) -> bool {
        (0..part.len() / 2).all(|i| part[i] == part[part.len() - 1 - i])
    }

    // forward čita početak sleva nadesno, a backward zdesna nalevo
    let (mut forward, mut backward, mut power) = (0, 0, 1);
    let mut longest = 0;
    for (i, &byte) in bytes.iter().enumerate() {
        let letter = u64::from(byte);
        // staro se pomeri za jedno mesto, a novo slovo je poslednje
        forward = plus(times(forward, BASE), letter);
        // unazad je novo slovo prvo, pa vredi najviše
        backward = plus(backward, times(letter, power));
        power = times(power, BASE);
        if forward == backward {
            longest = i + 1;
        }
    }
    // Palindrom uvek daje jednake brojeve, pa duži od ovog ne postoji.
    // Obrnuto ne važi, pa presuđuju slova. Posle sudara se skraćuje.
    let kept = (0..=longest)
        .rev()
        .find(|&len| is_palindrome(&bytes[..len]))
        .unwrap_or(0);
    // ostatak unazad, pa ceo s
    let mut result = Vec::with_capacity(2 * bytes.len() - kept);
    result.extend(bytes[kept..].iter().rev());
    result.extend(bytes);
    // samo ASCII slova, pa je rezultat sigurno ispravan tekst
    String::from_utf8(result).unwrap()
}
