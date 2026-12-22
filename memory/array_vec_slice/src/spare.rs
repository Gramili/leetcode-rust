pub fn run(nums: [i32; 4]) -> String {
    // Mesto za šest, a brojeva još nema.
    let mut v = Vec::with_capacity(6);
    v.extend(nums);
    v.push(9);
    format!("{} {}", v.len(), v.capacity())
}
