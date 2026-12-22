//! Krug je samo jedan i unapred poznat, pa se čeka na njegov član, 4.

/// Svaki broj stigne do 1 ili do 4, pa su to jedina dva kraja.
pub fn is_happy(n: i32) -> bool {
    let mut at = n;
    while at != 1 && at != 4 {
        // zbir kvadrata cifara broja at
        let mut rest = at;
        at = 0;
        while rest > 0 {
            let digit = rest % 10;
            at += digit * digit;
            rest /= 10;
        }
    }
    at == 1
}
