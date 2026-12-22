pub fn run(nums: &[i32]) -> String {
    let v = nums.to_vec();
    // Koliko ih uđe, toliko i izađe: mesto se traži tačno.
    let all: Vec<i32> = v.iter().map(|x| x * 2).collect();
    // Koliko će ih proći, ne zna se unapred.
    let big: Vec<i32> = all.iter().copied().filter(|x| *x > 9).collect();
    format!("{} {}", all.capacity(), big.capacity())
}
