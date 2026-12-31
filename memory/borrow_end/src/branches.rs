pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    let view = s.as_str();
    if view.len() > 4 {
        // Na ovom putu pogled još treba, pa s samo čeka.
        format!("{view}: {}", view.len())
    } else {
        // Na ovom ga više niko ne pominje.
        s.push('!');
        s
    }
}
