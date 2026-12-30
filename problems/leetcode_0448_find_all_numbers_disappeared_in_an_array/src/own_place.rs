//! Svaki broj se zamenama dovede kući; prazna kuća otkriva ko nedostaje.
//! Vreme O(n), dodatna memorija O(1).

pub fn find_disappeared_numbers(mut nums: Vec<i32>) -> Vec<i32> {
    for i in 0..nums.len() {
        // Na mesto i posle zamene stigne drugi broj, pa i on ide dalje.
        // Kad kod kuće već stoji isti takav, ovaj je višak i ostaje tu.
        loop {
            let home = nums[i] as usize - 1;
            if nums[home] == nums[i] {
                break;
            }
            nums.swap(i, home);
        }
    }

    // Na mestu v - 1 bi stajao v da ga ima. Višak koji tu stoji se ne gleda.
    let wanted = 1..=nums.len() as i32;
    let pairs = wanted.zip(&nums).filter(|(v, x)| v != *x);
    pairs.map(|(v, _)| v).collect()
}
