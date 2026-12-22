//! Od kraja računa ka početku: nađe se operator koji se primenjuje
//! poslednji, pa se tekst po njemu podeli. Vreme O(n²), memorija O(n).

pub fn calculate(s: String) -> i32 {
    fn value(text: &[u8]) -> i64 {
        let last = |a, b| text.iter().rposition(|&c| c == a || c == b);

        // + i − se računaju posle * i /, pa imaju prednost u podeli. Među
        // jednakima je to onaj najdesniji, jer se računa sleva nadesno.
        if let Some(at) = last(b'+', b'-').or_else(|| last(b'*', b'/')) {
            let (left, right) = (value(&text[..at]), value(&text[at + 1..]));
            return match text[at] {
                b'+' => left + right,
                b'-' => left - right,
                b'*' => left * right,
                _ => left / right, // odseca ka nuli
            };
        }

        // Bez operatora ostaje jedan broj, možda sa razmacima oko njega.
        let digits = text.iter().filter(|c| c.is_ascii_digit());
        digits.fold(0, |number, c| number * 10 + i64::from(c - b'0'))
    }

    value(s.as_bytes()) as i32
}
