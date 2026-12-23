pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    s.push('!');
    let spare = s.capacity() - s.len();
    // Višak se vraća, a cap nestaje iz zapisa na stack-u.
    let b = s.into_boxed_str();
    format!("{b} {spare} {}", size_of_val(&b))
}
