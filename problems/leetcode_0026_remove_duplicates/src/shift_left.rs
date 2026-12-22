//! Svaki duplikat se izbaci, a ostatak niza se pomeri ulevo.
//! Vreme O(n²), dodatna memorija O(1).

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    let mut i = 1;

    // Dužina se čita u svakom krugu, jer se niz usput skraćuje.
    while i < nums.len() {
        if nums[i] == nums[i - 1] {
            // Sve iza mesta i prelazi za jedno mesto ulevo.
            nums.remove(i);
            // Mesto i se ne menja: na njemu je sada novi broj,
            // i njega tek treba proveriti.
        } else {
            i += 1;
        }
    }

    nums.len() as i32
}
