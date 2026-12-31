/// Mesto umanjene slike: isti naziv u drugom folderu, sa webp na kraju.
pub fn target(root: &str, name: &str) -> String {
    // Nastavak je sve iza poslednje tačke, ako tačke ima.
    let stem = match name.rfind('.') {
        Some(at) => &name[..at],
        None => name,
    };
    format!("{root}/{stem}.webp")
}

pub fn targets(root: &str, names: &[&str]) -> Vec<String> {
    names.iter().map(|name| target(root, name)).collect()
}
