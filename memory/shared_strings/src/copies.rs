pub fn run(text: &str) -> String {
    let word = String::from(text);
    let list = [word.clone(), word.clone(), word];
    let same_place = list[0].as_ptr() == list[1].as_ptr();
    let letters: usize = list.iter().map(|w| w.len()).sum();
    format!("{letters} {same_place}")
}
