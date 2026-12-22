//! Brojevi se prepišu u nov niz, a mesta do pune dužine popune nulama.

pub fn move_zeroes(nums: &mut Vec<i32>) {
    // samo ono što nije nula, istim redom
    let mut moved: Vec<i32> = Vec::with_capacity(nums.len());
    moved.extend(nums.iter().filter(|&&x| x != 0));
    // koliko fali do stare dužine, toliko je bilo nula
    moved.resize(nums.len(), 0);
    // zadatak gleda stari niz, pa se rezultat vraća u njega
    nums.copy_from_slice(&moved);
}
