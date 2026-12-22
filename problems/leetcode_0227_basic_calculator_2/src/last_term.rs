//! Jedan prolaz: završen zbir i poslednji sabirak, koji još čeka.
//! Vreme O(n), dodatna memorija O(1).

pub fn calculate(s: String) -> i32 {
    // `last` je poslednji sabirak, zajedno sa svojim znakom. Ne ulazi u
    // zbir dok se ne vidi da iza njega ne ide * ili /.
    let (mut sum, mut last, mut number) = (0_i64, 0_i64, 0_i64);
    // Operator ispred broja koji se čita. Prvi broj je kao posle plusa.
    let mut before = b'+';

    // Dodati plus na kraju završava i poslednji broj.
    for byte in s.bytes().chain([b'+']) {
        match byte {
            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),
            b' ' => {}
            operator => {
                match before {
                    // Nov sabirak: prethodni je sigurno završen.
                    b'+' => (sum, last) = (sum + last, number),
                    b'-' => (sum, last) = (sum + last, -number),
                    // Isti sabirak se nastavlja.
                    b'*' => last *= number,
                    _ => last /= number, // odseca ka nuli
                }
                (before, number) = (operator, 0);
            }
        }
    }
    (sum + last) as i32
}
