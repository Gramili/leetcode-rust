pub fn run(nums: &[i32]) -> String {
    let v = nums.to_vec();
    // Samo adresa, da se na kraju uporedi.
    let before = v.as_ptr();
    // Lanac je sada vlasnik brojeva, a v više ne važi.
    let it = v.into_iter().filter(|x| *x > 4);
    let big: Vec<i32> = it.collect();
    format!("{} {}", big.capacity(), big.as_ptr() == before)
}
