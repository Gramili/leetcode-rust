//! Spori i brzi pokazivač nad nizom ostataka: krug se nalazi bez tabele.
//! Vreme O(L) za L cifara posle zareza, dodatna memorija O(1).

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

    let first = num % den;
    if first == 0 {
        return out;
    }
    out.push('.');
    // Sledeći ostatak zavisi samo od prethodnog. Nula prelazi u nulu,
    // pa i konačan zapis završava „krugom“ dužine 1.
    let next = |r: u64| r * 10 % den;

    // 1. Brzi ide dva koraka, spori jedan, dok se ne sretnu u krugu.
    let (mut slow, mut fast) = (next(first), next(next(first)));
    while slow != fast {
        slow = next(slow);
        fast = next(next(fast));
    }
    // 2. Jedan kreće ispočetka; sreću se tačno na početku kruga.
    let mut entry = first;
    let mut lead = 0;
    while entry != slow {
        entry = next(entry);
        slow = next(slow);
        lead += 1;
    }

    // 3. Ispis: cifre pre kruga, pa jedan obilazak kruga.
    let mut rem = first;
    let digit = |rem: &mut u64, out: &mut String| {
        *rem *= 10;
        out.push(char::from(b'0' + (*rem / den) as u8));
        *rem %= den;
    };
    for _ in 0..lead {
        digit(&mut rem, &mut out);
    }
    if rem == 0 {
        return out; // krug je nula: zapis je konačan
    }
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
