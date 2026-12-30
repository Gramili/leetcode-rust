//! Dve tabele: za svaki broj najduži podniz koji se na njemu završava
//! penjanjem i najduži koji se završava spuštanjem. O(n²) vremena, O(n)
//! memorije.

pub fn wiggle_max_length(nums: Vec<i32>) -> i32 {
    let n = nums.len();
    // Sam broj je podniz dužine 1, i to u obe tabele.
    let (mut up, mut down) = (vec![1; n], vec![1; n]);
    let mut longest = 1;
    for i in 1..n {
        for j in 0..i {
            if nums[j] < nums[i] {
                // Penjanje j -> i sme samo posle spuštanja u j.
                up[i] = up[i].max(down[j] + 1);
            } else if nums[j] > nums[i] {
                down[i] = down[i].max(up[j] + 1);
            }
            // Jednaki se ne nastavljaju: razlika nula nije ni gore ni dole.
        }
        longest = longest.max(up[i]).max(down[i]);
    }
    longest
}
