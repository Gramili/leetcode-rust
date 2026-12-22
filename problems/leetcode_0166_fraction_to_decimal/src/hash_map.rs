//! Deljenje na papiru; za svaki ostatak se u HashMap pamti mesto cifre.
//! Vreme O(L) za L cifara posle zareza, dodatna memorija O(L).

use std::collections::HashMap;

pub fn fraction_to_decimal(numerator: i32, denominator: i32) -> String {
    // i64 zbog i32::MIN / -1, čija vrednost ne staje u i32.
    let num = i64::from(numerator);
    let den = i64::from(denominator);
    let mut out = String::new();
    if (num < 0) != (den < 0) && num != 0 {
        out.push('-');
    }
    let (num, den) = (num.unsigned_abs(), den.unsigned_abs());
    out += &(num / den).to_string();

    let mut rem = num % den;
    if rem == 0 {
        return out;
    }
    out.push('.');
    // Ostatak -> mesto u `out` na kome je njegova cifra.
    let mut place: HashMap<u64, usize> = HashMap::new();
    while rem != 0 {
        // insert vraća staro mesto ako je ostatak već viđen.
        if let Some(at) = place.insert(rem, out.len()) {
            out.insert(at, '(');
            out.push(')');
            return out;
        }
        rem *= 10;
        out.push(char::from(b'0' + (rem / den) as u8));
        rem %= den;
    }
    out
}
