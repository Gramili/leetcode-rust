//! Jednaki brojevi imaju iste bajtove. Četiri puta razvrstaj po jednom
//! bajtu i jednaki će stajati jedan do drugog, bez ijednog poređenja.

pub fn contains_duplicate(mut nums: Vec<i32>) -> bool {
    let mut spare = vec![0; nums.len()];
    for shift in [0, 8, 16, 24] {
        let byte = |x: i32| (x >> shift & 0xFF) as usize;
        // Koliko brojeva ima koji bajt, pomereno za jedno mesto...
        let mut start = [0; 257];
        for &x in &nums {
            start[byte(x) + 1] += 1;
        }
        // ...da bi zbir svih pre njega bio mesto gde njegovi počinju.
        for b in 0..256 {
            start[b + 1] += start[b];
        }
        // Prepisuje se redom, pa raspored iz prethodnih prolaza ostaje
        // sačuvan među brojevima sa istim bajtom.
        for &x in &nums {
            let place = &mut start[byte(x)];
            spare[*place] = x;
            *place += 1;
        }
        std::mem::swap(&mut nums, &mut spare);
    }
    // Negativni su završili iza pozitivnih. Za jednakost to ne smeta.
    nums.windows(2).any(|pair| pair[0] == pair[1])
}
