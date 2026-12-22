//! XOR svih brojeva, pa podela po jednom bitu u kom se dva tražena razlikuju.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn single_number(nums: Vec<i32>) -> Vec<i32> {
    // Parovi se ponište, pa ostaje a ^ b: jedinice su tamo gde se
    // dva tražena broja razlikuju.
    let diff = nums.iter().fold(0, |acc, &x| acc ^ x);

    // Samo najniža od tih jedinica. Obično -diff bi za i32::MIN
    // izašlo iz opsega.
    let bit = diff & diff.wrapping_neg();

    // Članovi para imaju isti bit, pa su uvek na istoj strani. Od dva
    // tražena je ovde tačno jedan.
    let mut a = 0;
    for &x in &nums {
        if x & bit != 0 {
            a ^= x;
        }
    }

    // (a ^ b) ^ a == b, pa druga strana ne mora ni da se sabira.
    vec![a, diff ^ a]
}
