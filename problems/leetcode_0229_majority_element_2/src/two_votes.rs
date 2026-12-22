//! Glasanje sa dva kandidata: izbacuju se po tri različita broja odjednom.

pub fn majority_element(nums: Vec<i32>) -> Vec<i32> {
    // Dva mesta za kandidate: (vrednost, glasovi). Bez glasova je prazno.
    let (mut a, mut b) = ((0, 0), (0, 0));
    for &x in &nums {
        // Prvo jednakost sa oba, pa tek onda prazno mesto. Obrnuto bi isti
        // broj mogao da zauzme oba mesta.
        if x == a.0 {
            a.1 += 1;
        } else if x == b.0 {
            b.1 += 1;
        } else if a.1 == 0 {
            a = (x, 1);
        } else if b.1 == 0 {
            b = (x, 1);
        } else {
            // Tri različita broja: x i po jedan primerak oba kandidata.
            a.1 -= 1;
            b.1 -= 1;
        }
    }
    // Glasovi nisu broj pojavljivanja, pa se kandidati broje ispočetka.
    let mut result = Vec::new();
    for (x, votes) in [a, b] {
        if votes > 0 && nums.iter().filter(|&&y| y == x).count() > nums.len() / 3 {
            result.push(x);
        }
    }
    result
}
