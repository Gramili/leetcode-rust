//! Svaka nula se izvadi iz niza i doda na kraj.

pub fn move_zeroes(nums: &mut Vec<i32>) {
    let mut i = 0;
    // Svako mesto se gleda jednom. Broj krugova je određen unapred, jer
    // se nule sa kraja ne smeju ponovo vaditi: petlja ne bi stala.
    for _ in 0..nums.len() {
        if nums[i] == 0 {
            // sve iza mesta i prelazi za jedno mesto ulevo
            let zero = nums.remove(i);
            nums.push(zero);
            // na mestu i je sada nov broj, pa se i ne pomera
        } else {
            i += 1;
        }
    }
}
