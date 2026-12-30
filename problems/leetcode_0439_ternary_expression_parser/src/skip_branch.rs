//! Sleva: uslov odmah kaže koja grana važi, a druga se samo preskoči.

pub fn parse_ternary(expression: String) -> String {
    let bytes = expression.as_bytes();
    // `at` uvek stoji na vrednosti ili uslovu; ti znakovi su na parnim
    // mestima, a između njih su znaci pitanja i dvotačke
    let mut at = 0;
    while bytes.get(at + 1) == Some(&b'?') {
        let holds = bytes[at] == b'T';
        // u oba slučaja se prelazi na početak prve grane
        at += 2;
        if !holds {
            // koliko dvotačaka još treba do kraja prve grane
            let mut open = 1;
            while open > 0 {
                // znak pitanja otvara uslov, a dvotačka ga razrešava
                open += if bytes[at + 1] == b'?' { 1 } else { -1 };
                at += 2;
            }
        }
    }
    // iza vrednosti nije znak pitanja, pa je ona ceo odgovor
    char::from(bytes[at]).to_string()
}
