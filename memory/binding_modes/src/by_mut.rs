pub fn run(text: &str) -> String {
    let mut order: Option<(String, u32)> = Some((String::from(text), 2));
    // I if let koristi isto pravilo kao match.
    if let Some((name, count)) = &mut order {
        name.push('!');
        // Bez zvezdice bi se menjala adresa, a ne broj.
        *count += 1;
    }
    format!("{order:?}")
}
