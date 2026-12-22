//! Svako pojavljivanje se izbaci, a ostatak niza se pomeri ulevo.
//! Vreme O(n²), dodatna memorija O(1).

pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {
    let mut i = 0;

    // Dužina se čita u svakom krugu, jer se niz usput skraćuje.
    while i < nums.len() {
        if nums[i] == val {
            // Sve iza mesta i prelazi za jedno mesto ulevo.
            nums.remove(i);
            // Mesto i se ne menja: na njemu je sada sledeći broj,
            // a i on može da bude val.
        } else {
            i += 1;
        }
    }

    nums.len() as i32
}
