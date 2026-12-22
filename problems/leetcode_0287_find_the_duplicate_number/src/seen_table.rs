//! Tabela viđenih: broj koji nađe svoje polje već štiklirano je odgovor.

pub fn find_duplicate(nums: Vec<i32>) -> i32 {
    // vrednosti su od 1 do n, a dužina je n + 1, pa polje n postoji
    let mut seen = vec![false; nums.len()];
    for x in nums {
        // replace štiklira polje i vrati šta je u njemu bilo pre toga
        if std::mem::replace(&mut seen[x as usize], true) {
            return x;
        }
    }
    unreachable!("n + 1 brojeva od 1 do n: neki se ponavlja")
}
