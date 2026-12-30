//! Rekurzija sa zajedničkim mestom: svaki poziv vrati tekst jedne zagrade.
//! Vreme O(n + d · L), memorija O(d + L), gde je d najveća dubina.

pub fn decode_string(s: String) -> String {
    /// Čita do svoje zatvorene zagrade, ili do kraja teksta, i nju potroši.
    fn part(bytes: &[u8], at: &mut usize) -> String {
        let mut text = String::new();
        let mut count = 0;
        while *at < bytes.len() {
            let byte = bytes[*at];
            // Pomera se pre obrade, pa unutrašnji poziv kreće iza zagrade.
            *at += 1;
            match byte {
                b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),
                b'[' => {
                    let inner = part(bytes, at);
                    for _ in 0..count {
                        text.push_str(&inner);
                    }
                    // Sledeći broj se opet skuplja od nule.
                    count = 0;
                }
                b']' => break,
                _ => text.push(char::from(byte)),
            }
        }
        text
    }

    part(s.as_bytes(), &mut 0)
}
