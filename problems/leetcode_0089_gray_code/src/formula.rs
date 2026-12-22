//! Formula: i-ti broj je i ^ (i >> 1), bez ijednog prethodnog.
//! Vreme O(2ⁿ), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn gray_code(n: i32) -> Vec<i32> {
    // Bit rezultata je 1 tačno tamo gde se u broju i razlikuju taj bit i
    // prvi viši od njega. Pomeranje udesno dovede viši bit na isto mesto,
    // a XOR ih uporedi, sve parove odjednom.
    (0..1 << n).map(|i| i ^ (i >> 1)).collect()
}
