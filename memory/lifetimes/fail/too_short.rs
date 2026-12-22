fn longer<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

pub fn run(text: &str) -> String {
    let a = String::from(text);
    let part;
    {
        let b = String::from("jutro");
        part = longer(&a, &b);
    } // b nestaje ovde
    format!("{part}!")
}
