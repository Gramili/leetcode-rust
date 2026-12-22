pub fn run(nums: &[i32]) -> String {
    let v = nums.to_vec();
    let limit = 9;
    // Samo struktura na stack-u; još ništa nije računato.
    let mut it = v.iter().map(|x| x * 2).filter(|x| *x > limit);
    // Svaki poziv povuče tek onoliko brojeva koliko mora.
    let a = it.next();
    let b = it.next();
    format!("{a:?} {b:?}")
}
