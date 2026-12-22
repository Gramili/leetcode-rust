//! Sabiranje po upitu: svaki upit sabira ceo svoj raspon iz početka.
//! Vreme O(n · q) za q upita, memorija O(1) bez rezultata.

pub fn range_sums(nums: &[i64], queries: &[(usize, usize)]) -> Vec<i64> {
    let mut out = Vec::with_capacity(queries.len());
    for &(l, r) in queries {
        // Svaki upit kreće od nule, iako je deo njegovog raspona možda
        // već sabran u nekom ranijem upitu.
        let mut sum = 0;
        // l..=r uključuje i r, baš kako je raspon zadat.
        for &x in &nums[l..=r] {
            sum += x;
        }
        out.push(sum);
    }
    out
}
