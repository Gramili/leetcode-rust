//! Uredi niz, pa pogledaj susede: jednaki tada stoje jedan do drugog.
//! Vreme O(n log n), dodatna memorija O(1).

pub fn find_duplicates(mut nums: Vec<i32>) -> Vec<i32> {
    nums.sort_unstable();

    // Svaki broj se javlja najviše dvaput, pa jednaki susedi čine tačno
    // jedan par, i nijedan broj ne može da bude upisan dva puta.
    let pairs = nums.windows(2).filter(|pair| pair[0] == pair[1]);
    pairs.map(|pair| pair[0]).collect()
}
