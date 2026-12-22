//! Gruba sila: za svaki početak množi redom do kraja niza.
//! Vreme O(n²), dodatna memorija O(1).

pub fn max_product(nums: Vec<i32>) -> i32 {
    let mut best = i32::MIN;

    for start in 0..nums.len() {
        // Proizvod dela od start do sadašnjeg mesta. Svaki sledeći se
        // dobija jednim množenjem, a ne iz početka.
        let mut product = 1;
        for &x in &nums[start..] {
            product *= x;
            best = best.max(product);
            // Posle nule su svi proizvodi nula, a nula je već uračunata.
            if product == 0 {
                break;
            }
        }
    }
    best
}
