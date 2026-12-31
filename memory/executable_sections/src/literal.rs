pub fn run(n: usize) -> String {
    let word = &"cita samog sebe"[..n + 4];
    let path = std::env::current_exe().unwrap();
    let file = std::fs::read(path).unwrap();
    // Izvršni fajl je niz bajtova, kao i svaki drugi.
    let mut parts = file.windows(word.len());
    let found = parts.any(|part| part == word.as_bytes());
    format!("{word}: {found}")
}
