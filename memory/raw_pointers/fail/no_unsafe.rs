pub fn run(n: i32) -> i32 {
    let value = n;
    let p: *const i32 = &raw const value;
    // Bezbedan kod sme da napravi adresu, ali ne i da kroz nju čita.
    let seen = *p;
    seen + 1
}
