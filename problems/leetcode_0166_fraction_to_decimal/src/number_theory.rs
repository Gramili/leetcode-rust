//! Dužina dela pre perioda se čita iz faktora 2 i 5 imenioca, pa se
//! period ispisuje dok se ostatak ne vrati. Bez ikakvog pamćenja ostataka.
//! Vreme O(L) za L cifara posle zareza, dodatna memorija O(1).

pub fn fraction_to_decimal(numerator: i32, denominator: i32) -> String {
    fn gcd(mut a: u64, mut b: u64) -> u64 {
        while b != 0 {
            (a, b) = (b, a % b);
        }
        a
    }

    // i64 zbog i32::MIN / -1, čija vrednost ne staje u i32.
    let num = i64::from(numerator);
    let den = i64::from(denominator);
    let mut out = String::new();
    if (num < 0) != (den < 0) && num != 0 {
        out.push('-');
    }
    let (num, den) = (num.unsigned_abs(), den.unsigned_abs());
    out += &(num / den).to_string();

    let rem = num % den;
    if rem == 0 {
        return out;
    }
    out.push('.');
    // Skraćen razlomak rem / den ima iste cifre posle zareza.
    let g = gcd(rem, den);
    let (mut rem, den) = (rem / g, den / g);

    // den = 2^twos * 5^fives * ostalo; pre perioda je max(twos, fives)
    // cifara, jer toliko puta treba pomnožiti sa 10 da 2 i 5 nestanu.
    let twos = den.trailing_zeros();
    let mut rest = den >> twos;
    let mut fives = 0;
    while rest % 5 == 0 {
        rest /= 5;
        fives += 1;
    }
    let lead = twos.max(fives);

    let digit = |rem: &mut u64, out: &mut String| {
        *rem *= 10;
        out.push(char::from(b'0' + (*rem / den) as u8));
        *rem %= den;
    };
    for _ in 0..lead {
        digit(&mut rem, &mut out);
    }
    // Imenilac je bio samo od dvojki i petica: ostatak je već nula.
    if rest == 1 {
        return out;
    }
    // Ovaj ostatak je već u krugu; period traje dok se ne vrati.
    let entry = rem;
    out.push('(');
    loop {
        digit(&mut rem, &mut out);
        if rem == entry {
            break;
        }
    }
    out.push(')');
    out
}
