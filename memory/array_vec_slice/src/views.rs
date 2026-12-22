fn sum(part: &[i32]) -> i32 {
    // Ne zna ko je vlasnik, i to joj ne treba.
    part.iter().sum()
}

pub fn run(nums: [i32; 4]) -> String {
    let a = nums;
    let v = nums.to_vec();
    let b: Box<[i32]> = Box::from(nums);
    let x = sum(&a);
    // Samo drugi i treći broj.
    let y = sum(&v[1..3]);
    let z = sum(&b);
    format!("{x} {y} {z}")
}
