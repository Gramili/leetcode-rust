pub fn run(text: &str) -> String {
    let a = String::from(text);
    // a se samo čita, i posle ovoga i dalje važi.
    let twice = format!("{a}, {a}");
    drop(a);
    twice
}
