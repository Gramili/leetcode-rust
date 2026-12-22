//! Prvi prolaz sabije brojeve na početak, drugi ostatak popuni nulama.

pub fn move_zeroes(nums: &mut Vec<i32>) {
    // toliko brojeva je do sada sačuvano, i tu ide sledeći
    let mut write = 0;
    for read in 0..nums.len() {
        let x = nums[read];
        // Upis bez pitanja: mesto write je već pročitano.
        nums[write] = x;
        // true je 1, false je 0; posle nule isto mesto čeka sledeći broj
        write += usize::from(x != 0);
    }
    // od write nadalje su ostale stare vrednosti, ne nule
    nums[write..].fill(0);
}
