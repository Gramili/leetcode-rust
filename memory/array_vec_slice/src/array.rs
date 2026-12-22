pub fn run(nums: [i32; 4]) -> String {
    // Četiri broja stoje u samom okviru, bez heap-a.
    let a = nums;
    // Prepisuje se svih 16 bajtova.
    let mut b = a;
    b[0] = 0;
    format!("{a:?} {b:?}")
}
