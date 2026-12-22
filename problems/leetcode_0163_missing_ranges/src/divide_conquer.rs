//! Podeli pa vladaj: srednji broj deli opseg na dva. Deo u kom je brojeva
//! tačno koliko i vrednosti nema rupa i preskače se ceo. Vreme O(n) u
//! najgorem slučaju, O(k log n) kad je rupa k; dodatna memorija O(log n).

pub fn find_missing_ranges(nums: Vec<i32>, lower: i32, upper: i32) -> Vec<Vec<i32>> {
    /// Rupe u [lo, hi], ako su u tom opsegu tačno brojevi iz `part`.
    fn walk(part: &[i32], lo: i64, hi: i64, out: &mut Vec<Vec<i32>>) {
        // Prazan opseg: levo ili desno od srednjeg nije ostalo ništa.
        if lo > hi {
            return;
        }
        // Nijednog broja: ceo opseg je jedna rupa.
        if part.is_empty() {
            out.push(vec![lo as i32, hi as i32]);
            return;
        }
        // Brojevi su različiti i unutar opsega. Ako ih ima koliko i
        // vrednosti, svaka je tu, i deo ne treba ni gledati.
        if part.len() as i64 == hi - lo + 1 {
            return;
        }
        // Srednji broj postoji, pa rupe mogu biti samo levo i desno.
        let mid = part.len() / 2;
        let x = i64::from(part[mid]);
        // Prvo leva strana, da spisak ostane uređen.
        walk(&part[..mid], lo, x - 1, out);
        walk(&part[mid + 1..], x + 1, hi, out);
    }
    let mut out = Vec::new();
    walk(&nums, i64::from(lower), i64::from(upper), &mut out);
    out
}
