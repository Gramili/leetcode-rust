//! Vraćanje unazad: višak se prebroji unapred, a za svaku zagradu se bira
//! da li ostaje. Vreme O(2ⁿ + n · K), dodatna memorija O(n).

pub fn remove_invalid_parentheses(s: String) -> Vec<String> {
    struct Search<'a> {
        s: &'a [u8],
        /// Tekst koji se upravo gradi; jedan za celu pretragu.
        kept: String,
        found: Vec<String>,
    }

    impl Search<'_> {
        /// Odlučuje o znaku na mestu `at`, pa rekurzijom o ostalima.
        fn choose(
            &mut self,
            at: usize,
            // koliko je zagrada do sada otvoreno, a nije zatvoreno
            open: usize,
            // koliko još `(` i koliko još `)` mora da se obriše
            left: usize,
            right: usize,
            // da li je prethodni znak obrisan
            skipped: bool,
        ) {
            let Some(&c) = self.s.get(at) else {
                // Višak je obrisan i nijedna zagrada nije ostala otvorena.
                if open + left + right == 0 {
                    self.found.push(self.kept.clone());
                }
                return;
            };
            // Od istih susednih zagrada brišu se samo prve. Zato znak
            // iza istog takvog, koji je ostao, više ne sme da se briše.
            let same = at > 0 && self.s[at - 1] == c;
            if skipped || !same {
                if c == b'(' && left > 0 {
                    self.choose(at + 1, open, left - 1, right, true);
                }
                if c == b')' && right > 0 {
                    self.choose(at + 1, open, left, right - 1, true);
                }
            }
            let open = match c {
                b'(' => open + 1,
                // Nema šta da zatvori, pa ne može da ostane.
                b')' if open == 0 => return,
                b')' => open - 1,
                _ => open,
            };
            self.kept.push(char::from(c));
            self.choose(at + 1, open, left, right, false);
            self.kept.pop();
        }
    }

    // Koliko je zagrada viška: `)` bez para i `(` bez para.
    let (mut left, mut right) = (0, 0);
    for c in s.bytes() {
        match c {
            b'(' => left += 1,
            b')' if left == 0 => right += 1,
            b')' => left -= 1,
            _ => {}
        }
    }
    let mut search = Search {
        s: s.as_bytes(),
        kept: String::with_capacity(s.len()),
        found: Vec::new(),
    };
    search.choose(0, 0, left, right, false);
    search.found
}
