pub fn run(nums: &[u32]) -> u32 {
    let v = nums.to_vec();
    let first = &v[0];
    // Rezultat sme da se upiše preko brojeva iz v.
    let out: Vec<u32> = v.into_iter().map(|x| x * 10).collect();
    *first + out[0]
}
