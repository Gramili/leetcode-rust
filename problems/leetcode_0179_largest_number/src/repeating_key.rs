//! Ključ po broju: cifre broja ponovljene bez kraja, 34 → 343434...

use std::cmp::Reverse;

/// „ab“ je veće od „ba“ tačno kad je aaa... veće od bbb..., pa svaki
/// broj dobija svoj ključ, i sortira se po običnim brojevima.
pub fn largest_number(mut nums: Vec<i32>) -> String {
    // prvih 18 cifara od xxx...; toliko razdvaja svaka dva broja koja
    // imaju najviše 10 cifara
    fn key(x: i32) -> u64 {
        let x = x as u64;
        let digits = x.checked_ilog10().unwrap_or(0) + 1;
        let (mut key, mut room) = (0, 18);
        while room >= digits {
            // sledeći primerak broja staje desno od prethodnih
            room -= digits;
            key += x * 10_u64.pow(room);
        }
        // na kraju ostaje mesta samo za početne cifre broja
        key + x / 10_u64.pow(digits - room)
    }

    // svaki ključ se izračuna jednom i pamti do kraja sortiranja
    nums.sort_by_cached_key(|&x| Reverse(key(x)));
    // najveći je na početku; ako je i on nula, sve su nule
    if nums[0] == 0 {
        return "0".to_string();
    }
    nums.iter().map(i32::to_string).collect()
}
