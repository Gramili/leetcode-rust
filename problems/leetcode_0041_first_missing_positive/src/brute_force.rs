//! Isprobaj redom 1, 2, 3... i za svaki pregledaj ceo niz.
//! Vreme O(n²), dodatna memorija O(1).

pub fn first_missing_positive(nums: Vec<i32>) -> i32 {
    let mut wanted = 1;

    // Svaki krug traži sledeći broj. Najviše n krugova uspe, jer niz
    // ima samo n mesta.
    while nums.contains(&wanted) {
        wanted += 1;
    }
    wanted
}
