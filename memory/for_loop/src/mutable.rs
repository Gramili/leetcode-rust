pub fn run(words: &[&str]) -> String {
    let mut v: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    // w sme da menja element na mestu.
    for w in &mut v {
        w.push('!');
    }
    v.join(" ")
}
