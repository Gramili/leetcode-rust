pub fn run(nums: &[i32]) -> String {
    let mut v = nums.to_vec();
    // Drugo mesto se sazna tek iz podataka.
    let to = v[0] as usize % v.len();
    match v.get_disjoint_mut([0, to]) {
        Ok([a, b]) => {
            *b += *a;
            *a = 0;
        }
        // Ista dva broja: to nisu dva mesta, nego jedno.
        Err(_) => return String::from("isto mesto"),
    }
    format!("{v:?}")
}
