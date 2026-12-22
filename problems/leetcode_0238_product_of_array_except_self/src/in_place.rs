//! U nizu odgovora: prvi prolaz upiše levi deo, drugi ga pomnoži desnim.

/// Jedini niz je onaj koji se i vraća; desni proizvod je jedan broj.
pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {
    let mut answer = Vec::with_capacity(nums.len());
    let mut left = 1_i32;
    for &x in &nums {
        // prvo upis, pa množenje: x ne sme u sopstveni odgovor
        answer.push(left);
        left = left.wrapping_mul(x);
    }
    let mut right = 1_i32;
    for (slot, &x) in answer.iter_mut().zip(&nums).rev() {
        // ovde već čeka levi deo, i posle ovoga je mesto gotovo
        *slot = slot.wrapping_mul(right);
        right = right.wrapping_mul(x);
    }
    answer
}
