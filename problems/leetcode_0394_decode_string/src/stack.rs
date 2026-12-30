//! Stek posebnih tekstova: zagrada odloži započet tekst zajedno sa brojem.
//! Vreme O(n + d · L), memorija O(d + L), bez rekurzije.

pub fn decode_string(s: String) -> String {
    // Tekstovi oko tekućeg, i koliko puta tekući treba ponoviti u njima.
    let mut waiting: Vec<(String, usize)> = Vec::new();
    let mut current = String::new();
    let mut count = 0;
    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),
            b'[' => {
                // Oba podatka se odlože, i oba kreću ispočetka.
                let outer = std::mem::take(&mut current);
                waiting.push((outer, std::mem::take(&mut count)));
            }
            b']' => {
                let (outer, times) = waiting.pop().unwrap();
                // Tekući je gotov, a nastavlja se onaj oko njega.
                let inner = std::mem::replace(&mut current, outer);
                for _ in 0..times {
                    current.push_str(&inner);
                }
            }
            _ => current.push(char::from(byte)),
        }
    }
    current
}
