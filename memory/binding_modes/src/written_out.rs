pub fn run(text: &str) -> String {
    let order: Option<(String, u32)> = Some((String::from(text), 2));
    let look = &order;
    // Zvezdica stiže do same vrednosti, pa svako ime kaže svoje.
    match *look {
        Some((ref name, mut count)) => {
            // Menja se kopija, a ne broj u porudžbini.
            count += 1;
            format!("{name} x{count}, {look:?}")
        }
        None => String::from("prazno"),
    }
}
