//! Dužina ispred: `4#abcd`. Tekst se ne čita, nego odseče po dužini.

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn encode(&self, strs: Vec<String>) -> String {
        /// Cifre broja, od prve: prvo sve ispred poslednje, pa ona.
        fn push_number(out: &mut String, n: usize) {
            if n > 9 {
                push_number(out, n / 10);
            }
            out.push(char::from(b'0' + (n % 10) as u8));
        }

        // najviše tri cifre i taraba uz svaki tekst: jedno zauzimanje
        let size = strs.iter().map(|text| text.len() + 4).sum();
        let mut out = String::with_capacity(size);
        for text in &strs {
            // dužina je u bajtovima, jer se po bajtovima posle i seče
            push_number(&mut out, text.len());
            out.push('#');
            out.push_str(text);
        }
        out
    }

    pub fn decode(&self, s: String) -> Vec<String> {
        let mut out = Vec::new();
        let mut rest = s.as_str();
        // prva taraba je uvek naša: ispred nje mogu da budu samo cifre
        while let Some(at) = rest.bytes().position(|b| b == b'#') {
            let len = rest[..at].parse().unwrap();
            // tarabe i cifre iz samog teksta se ovde i ne pogledaju
            let (text, next) = rest[at + 1..].split_at(len);
            out.push(text.to_string());
            rest = next;
        }
        out
    }
}
