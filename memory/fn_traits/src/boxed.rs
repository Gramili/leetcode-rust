/// Dva closure-a su dva tipa, a funkcija mora da vrati jedan.
fn pick(text: &str) -> Box<dyn Fn(usize) -> usize> {
    let s = String::from(text);
    if s.len() > 3 {
        Box::new(move |n| s.len() + n)
    } else {
        Box::new(move |n| s.len() * n)
    }
}

pub fn run(text: &str) -> usize {
    let f = pick(text);
    f(10)
}
