//! Brojanje cifru po cifru: koliko ih je do gornje granice, manje oni
//! ispod donje. Nijedan se ne pravi.

pub fn strobogrammatic_in_range(low: String, high: String) -> i32 {
    /// Koliko ih je manjih od `bound`; sa `or_equal` računa se i on sam.
    fn up_to(bound: &[u8], or_equal: bool, middles: &[i32; 16]) -> i32 {
        let n = bound.len();
        // svi kraći su manji: jednocifrena tri, a duži nemaju nulu spolja
        let mut total = if n > 1 { 3 } else { 0 };
        total += (2..n).map(|len| 4 * middles[len - 2]).sum::<i32>();

        // iste dužine: prati granicu po prvoj polovini
        for (left, digit) in bound.iter().enumerate().take(n.div_ceil(2)) {
            let right = n - 1 - left;
            // srednja cifra stoji sama, pa 6 i 9 tu ne mogu
            let middle = left == right;
            let allowed: &[u8] = if middle { b"018" } else { b"01689" };
            let first = usize::from(left == 0 && n > 1);
            // manja cifra ovde čini ceo broj manjim, šta god da je dalje
            let smaller = allowed[first..].iter().filter(|d| *d < digit);
            let inside = right.saturating_sub(left + 1);
            total += smaller.count() as i32 * middles[inside];
            // cifru granice ne može da prati nijedan ovakav broj
            if !allowed.contains(digit) {
                return total;
            }
        }

        // ostao je jedan: prva polovina je kao u granici, a druga je ona,
        // okrenuta; poredi se sa stvarnom drugom polovinom
        let back = bound[..n / 2].iter().rev().map(|d| match d {
            b'6' => b'9',
            b'9' => b'6',
            same => *same,
        });
        let last = back.cmp(bound[n.div_ceil(2)..].iter().copied());
        total + i32::from(last.is_lt() || (or_equal && last.is_eq()))
    }

    // middles[k]: na koliko načina se popuni k mesta unutar broja, gde je
    // i nula dozvoljena; svaki spoljni par ima pet mogućnosti
    let mut middles = [1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for k in 2..middles.len() {
        middles[k] = 5 * middles[k - 2];
    }
    let below_low = up_to(low.as_bytes(), false, &middles);
    up_to(high.as_bytes(), true, &middles) - below_low
}
