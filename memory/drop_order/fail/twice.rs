pub fn run(names: [&str; 3]) -> String {
    let a = String::from(names[0]);
    drop(a); // prvi put
    // Ista memorija bi se oslobodila dvaput.
    drop(a);
    names[0].to_string()
}
