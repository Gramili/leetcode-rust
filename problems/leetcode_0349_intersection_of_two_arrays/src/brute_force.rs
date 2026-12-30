//! Gruba sila: svaki broj iz prvog niza potraži u drugom, pa u odgovoru.

/// Vreme O(m · n), dodatna memorija O(1) pored odgovora.
pub fn intersection(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    let mut answer = Vec::new();
    for x in nums1 {
        // Drugi uslov čuva od ponavljanja: isti broj ulazi samo jednom.
        if nums2.contains(&x) && !answer.contains(&x) {
            answer.push(x);
        }
    }
    answer
}
