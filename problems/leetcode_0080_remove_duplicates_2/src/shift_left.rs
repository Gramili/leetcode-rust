//! Svaki treći jednak broj se izbaci, a ostatak niza se pomeri ulevo.
//! Vreme O(n²), dodatna memorija O(1).

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    // Prva dva broja uvek ostaju, koja god da su.
    let mut i = 2;

    // Dužina se čita u svakom krugu, jer se niz usput skraćuje.
    while i < nums.len() {
        // Niz je sortiran: ako je broj jednak onom dva mesta ranije,
        // onda je i onaj između njih isti, pa su to tri jednaka.
        if nums[i] == nums[i - 2] {
            // Sve iza mesta i prelazi za jedno mesto ulevo.
            nums.remove(i);
            // Mesto i se ne menja: na njemu je sada neproveren broj.
        } else {
            i += 1;
        }
    }

    nums.len() as i32
}
