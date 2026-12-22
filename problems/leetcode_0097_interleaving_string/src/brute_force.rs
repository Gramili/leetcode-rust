//! Gruba sila: sledeće slovo uzmi iz prve reči, pa probaj i iz druge.
//! Vreme O(2ᵐ⁺ⁿ), memorija O(m + n) za otvorene pozive.

pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {
    /// Može li ostatak `c` da se složi od ostataka `a` i `b`?
    fn weave(a: &[u8], b: &[u8], c: &[u8]) -> bool {
        // Dužine se slažu, pa su tada potrošene i prve dve reči.
        let Some((next, rest)) = c.split_first() else {
            return true;
        };
        // Slovo iz prve reči, ako je baš ono na redu.
        let from_a = a.first() == Some(next) && weave(&a[1..], b, rest);
        // Kad to ne uspe, isto slovo iz druge. Oba pokušaja su potrebna:
        // unapred se ne vidi koji izbor vodi do kraja.
        from_a || (b.first() == Some(next) && weave(a, &b[1..], rest))
    }

    // Različit broj slova znači da sigurno ne može.
    if s1.len() + s2.len() != s3.len() {
        return false;
    }
    weave(s1.as_bytes(), s2.as_bytes(), s3.as_bytes())
}
