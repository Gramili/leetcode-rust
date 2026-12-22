//! Nađi prvi pad zdesna, zameni ga najmanjim većim i obrni rep.
//! Vreme O(n), dodatna memorija O(1).

pub fn next_permutation(nums: &mut Vec<i32>) {
    // Poslednje mesto iza kog stoji veći broj. Sve iza njega ne raste.
    let pivot = nums.windows(2).rposition(|pair| pair[0] < pair[1]);

    let tail = match pivot {
        Some(i) => {
            // Rep ne raste, pa je prvi veći broj zdesna ujedno i najmanji
            // od svih većih. Iza pivota sigurno postoji bar jedan.
            let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();
            nums.swap(i, j);
            i + 1
        }
        // Ceo niz ne raste: to je poslednji redosled, pa se obrće sve.
        None => 0,
    };

    // Rep ni posle zamene ne raste, pa ga obrtanje potpuno uredi.
    nums[tail..].reverse();
}
