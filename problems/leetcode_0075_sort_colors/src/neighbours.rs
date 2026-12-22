//! Zamena suseda: dok postoji par u pogrešnom redu, zameni ga.
//! Vreme O(n²), dodatna memorija O(1).

pub fn sort_colors(nums: &mut Vec<i32>) {
    // Dokle niz još može da bude neuređen.
    let mut end = nums.len();

    while end > 1 {
        // Mesto poslednje zamene u ovom prolazu.
        let mut last = 0;
        for i in 1..end {
            // Veća boja ide udesno, jedno mesto po zameni.
            if nums[i - 1] > nums[i] {
                nums.swap(i - 1, i);
                last = i;
            }
        }
        // Iza poslednje zamene niko nije bio u pogrešnom redu, pa je taj
        // deo gotov. Bez ijedne zamene je 0 i petlja staje.
        end = last;
    }
}
