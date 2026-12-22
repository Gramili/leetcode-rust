//! Gruba sila: za svako mesto pomnoži sve ostale, ispočetka.

/// Za svako mesto ceo niz, uz preskakanje tog jednog broja.
pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {
    let mut answer = Vec::with_capacity(nums.len());
    for skip in 0..nums.len() {
        let mut product = 1_i32;
        for (i, &x) in nums.iter().enumerate() {
            if i != skip {
                // sme da se prelije: kad odgovor staje, ostatak je tačan
                product = product.wrapping_mul(x);
            }
        }
        answer.push(product);
    }
    answer
}
