pub fn run(n: usize) -> String {
    let mut bytes = Vec::new();
    let mut marks = Vec::new();
    for i in 0..n {
        bytes.push(i as u8);
        // Nema šta da se upiše: samo dužina poraste.
        marks.push(());
    }
    let no_limit = marks.capacity() == usize::MAX;
    format!("{} {no_limit}", marks.len())
}
