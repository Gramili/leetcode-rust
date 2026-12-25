//! Sortiranje spajanjem: pre svakog spajanja prebroj parove između polovina.

/// O(n log n) za svaki ulaz.
pub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {
    let (lower, upper) = (i64::from(lower), i64::from(upper));
    // Zbir dela je razlika dva prefiksna zbira, pa se broje parovi.
    let mut sums = Vec::with_capacity(nums.len() + 1);
    let mut sum = 0;
    sums.push(sum);
    for x in nums {
        sum += i64::from(x);
        sums.push(sum);
    }

    let mut count = 0;
    let mut half = 1;
    while half < sums.len() {
        for block in sums.chunks_mut(2 * half) {
            // obe polovine su uređene; cela leva je iz ranijih mesta
            let (left, right) = block.split_at(half.min(block.len()));
            // left[from..to] su levi zbirovi dobri za trenutni desni
            let (mut from, mut to) = (0, 0);
            for sum in right {
                // Desni zbirovi rastu, pa se obe granice samo
                // pomeraju udesno.
                while from < left.len() && left[from] < sum - upper {
                    from += 1;
                }
                while to < left.len() && left[to] <= sum - lower {
                    to += 1;
                }
                count += to - from;
            }
            // Dva uređena dela biblioteka prepozna i samo ih spoji.
            block.sort();
        }
        half *= 2;
    }
    count as i32
}
