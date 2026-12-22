//! Sortiranje i dva pokazivača: jedno poređenje prebroji celu grupu parova.
//! Vreme O(n²), dodatna memorija O(1).

pub fn three_sum_smaller(mut nums: Vec<i32>, target: i32) -> i32 {
    nums.sort_unstable();

    let mut count = 0;
    for i in 0..nums.len() {
        // Kad iza i nema dva broja, uslov petlje odmah ne važi.
        let (mut l, mut r) = (i + 1, nums.len() - 1);

        while l < r {
            if nums[i] + nums[l] + nums[r] < target {
                // Sa najvećim preostalim je zbir dovoljno mali, pa je i
                // sa svakim između: treći sme da bude od l + 1 do r.
                count += (r - l) as i32;
                l += 1;
            } else {
                // I sa najmanjim preostalim je previše: r ne odgovara
                // nijednom drugom broju.
                r -= 1;
            }
        }
    }
    count
}
