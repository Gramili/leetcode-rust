fn double(n: usize) -> usize {
    n * 2
}

pub fn run(text: &str) -> usize {
    // Closure koji ništa ne pamti sme da stane pored obične funkcije.
    let steps: [fn(usize) -> usize; 2] = [double, |n| n + 1];
    let mut size = text.len();
    for step in steps {
        size = step(size);
    }
    size
}
