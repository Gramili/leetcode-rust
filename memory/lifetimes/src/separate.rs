// Od y se koristi samo dužina, pa rezultat ne zavisi od njega.
fn cut<'a, 'b>(x: &'a str, y: &'b str) -> &'a str {
    &x[..x.len().min(y.len())]
}

pub fn run(text: &str) -> String {
    let a = String::from(text);
    let part;
    {
        let b = String::from("dan");
        part = cut(&a, &b);
    } // b nestaje ovde
    format!("{part}!")
}
