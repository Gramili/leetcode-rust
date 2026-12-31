pub fn run(at: usize) -> String {
    let mut v = vec![10, 20, 30, 40, 50];
    // Na ovom mestu je sada 40.
    let place = 3;
    let gone = v.remove(at);
    format!("{gone} {}", v[place])
}
