//! Susret na sredini: svi završeci unapred, uređeni po vrednosti.
//! Vreme O(n · (2,52ⁿ + K)), dodatna memorija O(2,52ⁿ).

pub fn add_operators(num: String, target: i32) -> Vec<String> {
    // Znaci izraza su jedan broj: po dva bita ispred svake cifre.
    const PLUS: u32 = 1;
    const MINUS: u32 = 2;
    const TIMES: u32 = 3;
    let mark = |sign: u32, place: usize| sign << (2 * place);

    let (digits, n) = (num.as_bytes(), num.len());

    // Svi sabirci od svakog mesta: (gde se završava, koliki je, znaci).
    // Ide se od poslednje cifre, pa su kraći sabirci već gotovi.
    let mut terms: Vec<Vec<(usize, i64, u32)>> = vec![Vec::new(); n + 1];
    for at in (0..n).rev() {
        let (mut all, mut number) = (Vec::new(), 0);
        for end in at + 1..=n {
            number = number * 10 + i64::from(digits[end - 1] - b'0');
            all.push((end, number, 0));
            // Broj puta bilo koji sabirak koji počinje iza njega.
            for &(last, product, code) in &terms[end] {
                all.push((last, number * product, code | mark(TIMES, end)));
            }
            // Nula sme da bude broj, ali ne i početak dužeg broja.
            if number == 0 {
                break;
            }
        }
        terms[at] = all;
    }

    // Završeci: (vrednost, znaci) svega što može da stoji od `at` do
    // kraja. Iza poslednje cifre je samo prazan završetak, nula.
    let middle = n.div_ceil(3);
    let mut tails = vec![Vec::new(); n + 1];
    tails[n].push((0, 0));
    for at in (middle..n).rev() {
        let mut all = Vec::new();
        for &(end, product, signs) in &terms[at] {
            for &(rest, code) in &tails[end] {
                let code = code | signs;
                all.push((rest + product, code | mark(PLUS, at)));
                all.push((rest - product, code | mark(MINUS, at)));
            }
        }
        all.sort_unstable();
        tails[at] = all;
    }

    // Počeci: (zbir, znaci) do svakog mesta pre sredine.
    let mut heads = vec![Vec::new(); middle];
    heads[0].push((0, 0));
    let mut found = Vec::new();
    for at in 0..middle {
        for (sum, code) in std::mem::take(&mut heads[at]) {
            for &(end, product, signs) in &terms[at] {
                for (sign, value) in [(PLUS, product), (MINUS, -product)] {
                    let (sum, mut code) = (sum + value, code | signs);
                    if at > 0 {
                        code |= mark(sign, at);
                    } else if sign == MINUS {
                        continue; // ispred prvog broja nema znaka
                    }
                    if end < middle {
                        heads[end].push((sum, code));
                        continue;
                    }
                    // Do cilja nedostaje tačno `need`. Svi takvi završeci
                    // stoje jedan do drugog, jer je spisak uređen.
                    let need = i64::from(target) - sum;
                    let from = tails[end].partition_point(|t| t.0 < need);
                    let same = tails[end][from..].iter();
                    let same = same.take_while(|t| t.0 == need);
                    found.extend(same.map(|t| code | t.1));
                }
            }
        }
    }

    // Tekst se piše tek sada, i to samo za pogotke.
    let write = |code: u32| {
        // Deset cifara i devet znakova staje u dvadeset bajtova.
        let (mut text, mut length) = ([0; 20], 0);
        for (i, &digit) in digits.iter().enumerate() {
            let sign = (code >> (2 * i)) & 3;
            text[length] = b" +-*"[sign as usize];
            // Kad znaka nema, cifra ide preko razmaka.
            length += usize::from(sign != 0);
            text[length] = digit;
            length += 1;
        }
        String::from_utf8_lossy(&text[..length]).into_owned()
    };
    found.into_iter().map(write).collect()
}
