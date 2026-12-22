//! Za svaki par binarnom pretragom nađi koliko trećih brojeva odgovara.
//! Vreme O(n² log n), dodatna memorija O(1).

pub fn three_sum_smaller(mut nums: Vec<i32>, target: i32) -> i32 {
    // Broje se izbori mesta, a njih ima isto i kad se niz preuredi.
    nums.sort_unstable();

    let mut count = 0;
    for i in 0..nums.len() {
        for j in i + 1..nums.len() {
            // Treći broj mora da bude manji od ovoga.
            let limit = target - nums[i] - nums[j];

            // Samo desno od j, da se ista trojka ne prebroji više puta.
            let rest = &nums[j + 1..];

            // Svi koji odgovaraju su na početku ostatka, pa je granica
            // ujedno i njihov broj.
            count += rest.partition_point(|&x| x < limit) as i32;
        }
    }
    count
}
