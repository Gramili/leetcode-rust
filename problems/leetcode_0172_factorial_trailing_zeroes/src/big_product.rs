//! Stvarno izračunaj n! kao veliki broj, pa prebroj nule na kraju.

/// Veliki broj je vektor delova po devet cifara, od najnižeg ka najvišem:
/// 25 milijardi i 7 je `[7, 25]` u osnovi 10^9.
pub fn trailing_zeroes(n: i32) -> i32 {
    const BASE: i64 = 1_000_000_000;
    let mut parts = vec![1_i64]; // 0! je 1
    for factor in 2..=i64::from(n) {
        // kao množenje na papiru, samo je „cifra“ od devet cifara
        let mut carry = 0;
        for part in &mut parts {
            let value = *part * factor + carry;
            *part = value % BASE;
            carry = value / BASE;
        }
        if carry > 0 {
            // prenos je manji od činioca, pa je dovoljan jedan nov deo
            parts.push(carry);
        }
    }
    // delovi koji su cela nula donose po devet nula
    let empty = parts.iter().take_while(|&&part| part == 0).count();
    // prvi deo različit od nule donosi ostatak, cifru po cifru
    let mut part = parts[empty];
    let mut zeros = 9 * empty as i32;
    while part % 10 == 0 {
        part /= 10;
        zeros += 1;
    }
    zeros
}
