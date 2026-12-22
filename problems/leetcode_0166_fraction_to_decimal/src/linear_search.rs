//! Deljenje na papiru; viđeni ostaci se čuvaju u nizu i traže redom.
//! Vreme O(L²) za L cifara posle zareza, dodatna memorija O(L).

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
    let start = out.len();
    // seen[k] je ostatak od kog je nastala k-ta cifra posle zareza.
    let mut seen: Vec<u64> = Vec::new();
    while rem != 0 {
        // Isti ostatak daje iste cifre, pa odatle počinje period.
        if let Some(k) = seen.iter().position(|&r| r == rem) {
            out.insert(start + k, '(');
            out.push(')');
            return out;
        }
        seen.push(rem);
        rem *= 10;
        out.push(char::from(b'0' + (rem / den) as u8));
        rem %= den;
    }
    out
}
