//! Jednaki delovi: za svaki broj delova postoji samo jedna dobra podela.

/// Proba 2, 3, ... n delova, svaki put što jednakijih.
pub fn integer_break(n: i32) -> i32 {
    let product = |parts: i32| {
        // delovi se razlikuju najviše za jedan: extra njih je veće
        let (small, extra) = (n / parts, n % parts);
        (small + 1).pow(extra as u32) * small.pow((parts - extra) as u32)
    };
    // jedan deo nije dozvoljen, zato se kreće od dva
    (2..=n).map(product).max().unwrap_or(0)
}
