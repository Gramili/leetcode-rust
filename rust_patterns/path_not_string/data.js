// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "checked": "use std::path::{Component, Path, PathBuf};\n\n/// Mesto umanjene slike, ili `None` ako naziv vodi van foldera.\npub fn target(root: &Path, name: &Path) -> Option<PathBuf> {\n    // Prvo nov nastavak, da bi se proverilo baš ono što se upisuje.\n    let small = name.with_extension(\"webp\");\n    // Bez imena na kraju nema ni slike: prazan naziv, `.` ili `a/..`.\n    small.file_name()?;\n    // Dozvoljena su imena i `.`; koren i `..` nisu.\n    let inside = small\n        .components()\n        .all(|c| matches!(c, Component::Normal(_) | Component::CurDir));\n    if !inside {\n        return None;\n    }\n    Some(root.join(small))\n}\n\npub fn targets(root: &Path, names: &[&Path]) -> Vec<Option<PathBuf>> {\n    names.iter().map(|name| target(root, name)).collect()\n}\n",
  "glued": "/// Mesto umanjene slike: isti naziv u drugom folderu, sa webp na kraju.\npub fn target(root: &str, name: &str) -> String {\n    // Nastavak je sve iza poslednje tačke, ako tačke ima.\n    let stem = match name.rfind('.') {\n        Some(at) => &name[..at],\n        None => name,\n    };\n    format!(\"{root}/{stem}.webp\")\n}\n\npub fn targets(root: &str, names: &[&str]) -> Vec<String> {\n    names.iter().map(|name| target(root, name)).collect()\n}\n",
  "joined": "use std::path::{Path, PathBuf};\n\n/// Mesto umanjene slike: isti naziv u drugom folderu, sa webp na kraju.\npub fn target(root: &Path, name: &Path) -> PathBuf {\n    // Kosa crta se dodaje samo ako je potrebna.\n    let full = root.join(name);\n    // Gleda samo poslednji deo, pa tačka u folderu ne smeta.\n    full.with_extension(\"webp\")\n}\n\npub fn targets(root: &Path, names: &[&Path]) -> Vec<PathBuf> {\n    names.iter().map(|name| target(root, name)).collect()\n}\n"
 },
 "bench": {},
 "concepts": []
};
