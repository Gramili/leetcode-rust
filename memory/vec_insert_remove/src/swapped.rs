pub fn run(at: usize) -> String {
    let mut v = vec![10, 20, 30, 40, 50];
    // Na upražnjeno mesto dolazi poslednji broj.
    let gone = v.swap_remove(at);
    format!("{gone} {v:?}")
}
