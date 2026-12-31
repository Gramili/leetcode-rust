use std::path::{Path, PathBuf};

/// Mesto umanjene slike: isti naziv u drugom folderu, sa webp na kraju.
pub fn target(root: &Path, name: &Path) -> PathBuf {
    // Kosa crta se dodaje samo ako je potrebna.
    let full = root.join(name);
    // Gleda samo poslednji deo, pa tačka u folderu ne smeta.
    full.with_extension("webp")
}

pub fn targets(root: &Path, names: &[&Path]) -> Vec<PathBuf> {
    names.iter().map(|name| target(root, name)).collect()
}
