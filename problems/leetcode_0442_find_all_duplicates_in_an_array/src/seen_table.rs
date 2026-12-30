//! Tabela viđenih: broj je ujedno i mesto u njoj.
//! Vreme O(n), dodatna memorija O(n).

pub fn find_duplicates(nums: Vec<i32>) -> Vec<i32> {
    // Brojevi su od 1 do n, pa je polje 0 višak, ali nema oduzimanja.
    let mut seen = vec![false; nums.len() + 1];
    let mut twice = Vec::new();

    for x in nums {
        // `replace` upiše „viđen“ i vrati ono što je dotle pisalo.
        if std::mem::replace(&mut seen[x as usize], true) {
            twice.push(x);
        }
    }
    twice
}
