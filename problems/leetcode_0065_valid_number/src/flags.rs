//! Jedan prolaz i tri zastavice: da li je već bila cifra, tačka, slovo e.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_number(s: String) -> bool {
    let bytes = s.as_bytes();

    // digit se odnosi na tekući deo: ispred e, pa iza njega.
    let (mut digit, mut dot, mut exponent) = (false, false, false);

    for (i, &byte) in bytes.iter().enumerate() {
        match byte {
            b'0'..=b'9' => digit = true,

            // Znak sme samo na početak teksta ili odmah iza slova e.
            b'+' | b'-' => {
                if i > 0 && !matches!(bytes[i - 1], b'e' | b'E') {
                    return false;
                }
            }

            // Tačka najviše jednom, i nikad u izložiocu.
            b'.' => {
                if dot || exponent {
                    return false;
                }
                dot = true;
            }

            // Slovo e najviše jednom, i tek posle bar jedne cifre.
            b'e' | b'E' => {
                if exponent || !digit {
                    return false;
                }
                exponent = true;
                // Izložilac mora da ima svoju cifru, pa se kreće iznova.
                digit = false;
            }

            // Svako drugo slovo.
            _ => return false,
        }
    }

    // Hvata "", "+", ".", "1e" i "1e-": poslednji deo je ostao bez cifre.
    digit
}
