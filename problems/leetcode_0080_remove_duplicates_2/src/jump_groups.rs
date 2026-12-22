//! Kraj svake grupe jednakih brojeva se traži skokovima koji se
//! udvostručuju, pa se od grupe upišu najviše dva broja.
//! Vreme O(n) u najgorem slučaju, dodatna memorija O(1).

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len();
    let mut read = 0;
    let mut write = 0;

    while read < n {
        // read uvek stoji na početku nove grupe.
        let value = nums[read];

        // Skači 1, 2, 4, 8... mesta dok se još vidi ista vrednost.
        let mut step = 1;
        while read + step < n && nums[read + step] == value {
            step *= 2;
        }

        // Granica je između poslednjeg uspešnog skoka i ovog koji je
        // promašio. Tu se traži polovljenjem.
        let from = read + step / 2;
        let to = n.min(read + step);
        let end = from + nums[from..to].partition_point(|&x| x == value);

        // Od grupe ostaju jedan ili dva primerka.
        let keep = (end - read).min(2);
        nums[write..write + keep].fill(value);
        write += keep;
        read = end;
    }

    write as i32
}
