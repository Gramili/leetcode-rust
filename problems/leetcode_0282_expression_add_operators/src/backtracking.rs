//! Vraćanje unazad: vrednost se vodi usput, uz poslednji sabirak.
//! Vreme O(4ⁿ + n · K), dodatna memorija O(n).

pub fn add_operators(num: String, target: i32) -> Vec<String> {
    struct Search<'a> {
        num: &'a str,
        target: i64,
        /// Izraz koji se upravo gradi; jedan za celu pretragu.
        text: String,
        found: Vec<String>,
    }

    impl Search<'_> {
        /// Cifre pre `at` su raspoređene i daju `value`, a `last` je
        /// poslednji sabirak u toj vrednosti, zajedno sa znakom.
        fn extend(&mut self, at: usize, value: i64, last: i64) {
            if at == self.num.len() {
                if value == self.target {
                    self.found.push(self.text.clone());
                }
                return;
            }
            let mut number = 0;
            for end in at + 1..=self.num.len() {
                let digit = self.num.as_bytes()[end - 1] - b'0';
                number = number * 10 + i64::from(digit);
                let times = last * number;
                let any = [
                    ("+", value + number, number),
                    ("-", value - number, -number),
                    // Množenje je jače: poslednji sabirak se izvadi iz
                    // vrednosti, pa se vrati pomnožen.
                    ("*", value - last + times, times),
                ];
                // Ispred prvog broja nema znaka.
                let first = [("", number, number)];
                let steps = if at == 0 { &first[..] } else { &any[..] };
                for &(sign, value, last) in steps {
                    // Dopiši znak i broj, reši ostatak, obriši dopisano.
                    let length = self.text.len();
                    self.text.push_str(sign);
                    self.text.push_str(&self.num[at..end]);
                    self.extend(end, value, last);
                    self.text.truncate(length);
                }
                // Nula sme da bude broj, ali ne i početak dužeg broja.
                if number == 0 {
                    break;
                }
            }
        }
    }

    let mut search = Search {
        num: &num,
        target: i64::from(target),
        text: String::with_capacity(2 * num.len()),
        found: Vec::new(),
    };
    search.extend(0, 0, 0);
    search.found
}
