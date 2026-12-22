//! Kraj svake grupe jednakih brojeva se traži skokovima koji se udvostručuju.
//! Vreme O(n) u najgorem slučaju, a mnogo manje kad su grupe duge.
//! Dodatna memorija O(1).

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len();
    let mut read = 0;
    let mut write = 0;

    while read < n {
        // read uvek stoji na početku nove grupe.
        let value = nums[read];
        nums[write] = value;
        write += 1;

        // Skači 1, 2, 4, 8... mesta dok se još vidi ista vrednost.
        let mut step = 1;
        while read + step < n && nums[read + step] == value {
            step *= 2;
        }

        // Poslednji uspešan skok je bio step / 2, a ovaj je preskočio
        // granicu ili izašao iz niza. Granica je između ta dva mesta.
        let from = read + step / 2;
        let to = n.min(read + step);
        read = from + nums[from..to].partition_point(|&x| x == value);
    }

    write as i32
}
