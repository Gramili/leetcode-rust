//! Jedan zajednički izlaz: zatvorena zagrada umnoži njegov kraj na mestu.
//! Vreme O(n + L), memorija O(d + L), bez rekurzije.

pub fn decode_string(s: String) -> String {
    // Bez zagrada izlaz nije duži od zapisa, a zagrade ga proširuju same.
    let mut out = String::with_capacity(s.len());
    // Za svaku otvorenu zagradu: gde u izlazu počinje njen tekst i koliko
    // puta treba da se pojavi.
    let mut waiting: Vec<(usize, usize)> = Vec::new();
    let mut count = 0;
    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),
            b'[' => {
                waiting.push((out.len(), count));
                count = 0;
            }
            b']' => {
                let (start, times) = waiting.pop().unwrap();
                // Prvi primerak već stoji u izlazu, na pravom mestu.
                let end = start + (out.len() - start) * times;
                // Konačna dužina je poznata, pa se memorija širi jednom.
                out.reserve(end - out.len());
                while out.len() < end {
                    // Umnožava se sve što je do sada spremno, pa svaki
                    // korak udvostruči urađeno; poslednji uzme ostatak.
                    let ready = out.len() - start;
                    let step = ready.min(end - out.len());
                    out.extend_from_within(start..start + step);
                }
            }
            _ => out.push(char::from(byte)),
        }
    }
    out
}
