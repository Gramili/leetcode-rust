//! Sortiranje spajanjem: pre svakog spajanja prebroj parove između polovina.

/// O(n log n) za svaki ulaz.
pub fn reverse_pairs(mut nums: Vec<i32>) -> i32 {
    let mut count = 0;
    let mut half = 1;
    while half < nums.len() {
        for block in nums.chunks_mut(2 * half) {
            // obe polovine su uređene; cela leva je iz ranijih mesta
            let (left, right) = block.split_at(half.min(block.len()));
            // toliko desnih je dovoljno malo za trenutni levi
            let mut small = 0;
            for &x in left {
                // Levi rastu, pa se granica pomera samo udesno.
                // Dvostruki broj ne staje uvek u i32.
                while small < right.len() && i64::from(x) > 2 * i64::from(right[small]) {
                    small += 1;
                }
                count += small;
            }
            // Dva uređena dela biblioteka prepozna i samo ih spoji.
            block.sort();
        }
        half *= 2;
    }
    count as i32
}
