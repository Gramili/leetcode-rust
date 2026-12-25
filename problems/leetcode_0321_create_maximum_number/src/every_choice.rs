//! Svi izbori: sledeća cifra može da bude bilo koja preostala, iz oba niza.

/// Svaki broj od k cifara koji sme da nastane, a pamti se najveći.
pub fn max_number(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<i32> {
    type Digits = Vec<i32>;

    /// `a` i `b` su neiskorišćeni krajevi nizova, a `left` broj cifara
    /// koje još nedostaju.
    fn extend(a: &[i32], b: &[i32], left: usize, path: &mut Digits, best: &mut Digits) {
        if left == 0 {
            // svi kandidati imaju k cifara, pa je veći niz i veći broj
            if *path > *best {
                best.clone_from(path);
            }
            return;
        }
        if a.len() + b.len() < left {
            return; // nema dovoljno cifara ni da se uzmu sve
        }
        for i in 0..a.len() {
            path.push(a[i]);
            // sve levo od i otpada, jer redosled mora da ostane
            extend(&a[i + 1..], b, left - 1, path, best);
            path.pop();
        }
        for j in 0..b.len() {
            path.push(b[j]);
            extend(a, &b[j + 1..], left - 1, path, best);
            path.pop();
        }
    }

    let mut best = Vec::new();
    extend(&nums1, &nums2, k as usize, &mut Vec::new(), &mut best);
    best
}
