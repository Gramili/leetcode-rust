//! Zdesna nalevo: gotove vrednosti čekaju na steku, a znak pitanja uzme dve.

pub fn parse_ternary(expression: String) -> String {
    // vrh je vrednost najbliža mestu na kom se čita
    let mut ready: Vec<u8> = Vec::new();
    let mut bytes = expression.bytes().rev();
    while let Some(byte) = bytes.next() {
        match byte {
            // samo razdvaja; obe vrednosti oko nje su na steku
            b':' => {}
            b'?' => {
                // levo od znaka pitanja je uvek baš jedan znak, uslov
                let condition = bytes.next().unwrap();
                // čitano je zdesna, pa je prva grana stigla poslednja
                let yes = ready.pop().unwrap();
                let no = ready.pop().unwrap();
                ready.push(if condition == b'T' { yes } else { no });
            }
            value => ready.push(value),
        }
    }
    char::from(ready[0]).to_string()
}
