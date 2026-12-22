//! Gruba sila: saberi svaku trojku mesta i-j-k i prebroj zbirove ispod cilja.
//! Vreme O(n³), dodatna memorija O(1).

pub fn three_sum_smaller(nums: Vec<i32>, target: i32) -> i32 {
    let mut count = 0;
    // i < j < k: svaki izbor tri mesta se pogleda tačno jednom.
    for i in 0..nums.len() {
        for j in i + 1..nums.len() {
            for k in j + 1..nums.len() {
                // Strogo manje: zbir jednak cilju se ne broji.
                if nums[i] + nums[j] + nums[k] < target {
                    count += 1;
                }
            }
        }
    }
    count
}
