use std::path::{Component, Path, PathBuf};

/// Mesto umanjene slike, ili `None` ako naziv vodi van foldera.
pub fn target(root: &Path, name: &Path) -> Option<PathBuf> {
    // Prvo nov nastavak, da bi se proverilo baš ono što se upisuje.
    let small = name.with_extension("webp");
    // Bez imena na kraju nema ni slike: prazan naziv, `.` ili `a/..`.
    small.file_name()?;
    // Dozvoljena su imena i `.`; koren i `..` nisu.
    let inside = small
        .components()
        .all(|c| matches!(c, Component::Normal(_) | Component::CurDir));
    if !inside {
        return None;
    }
    Some(root.join(small))
}

pub fn targets(root: &Path, names: &[&Path]) -> Vec<Option<PathBuf>> {
    names.iter().map(|name| target(root, name)).collect()
}
