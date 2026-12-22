pub fn run(nums: [i32; 4]) -> usize {
    let mut b: Box<[i32]> = Box::from(nums);
    // Nema praznog mesta, a ni metode koja bi ga tražila.
    b.push(9);
    b.len()
}
