//! Path instead of String: mesto umanjene slike u drugom folderu. Lepljenje
//! tekstova, `join` sa `with_extension`, i isto to uz proveru delova.
//!
//! Putanja nema `Display`, jer ne mora da bude ispravan tekst:
//!
//! ```compile_fail,E0277
//! let path = std::path::Path::new("mini/more.webp");
//! println!("{path}");
//! ```
//!
//! ```
//! let path = std::path::Path::new("mini/more.webp");
//! assert_eq!(path.display().to_string(), "mini/more.webp");
//! ```

pub mod checked;
pub mod glued;
pub mod joined;

#[cfg(test)]
mod tests {
    use super::{checked, glued, joined};
    use std::path::{Component, Path, PathBuf};

    const NAMES: [&str; 4] = ["more.jpg", "2024.leto/reka", ".skica", "/tmp/a.jpg"];

    fn paths() -> [&'static Path; 4] {
        NAMES.map(Path::new)
    }

    #[test]
    fn page_example() {
        assert_eq!(
            glued::targets("mini/", &NAMES),
            [
                "mini//more.webp",
                "mini//2024.webp",
                "mini//.webp",
                "mini///tmp/a.webp"
            ]
        );
        let root = Path::new("mini/");
        // Poređenje kao tekst: `==` nad putanjama bi oprostilo duplu crtu.
        let shown: Vec<String> = joined::targets(root, &paths())
            .iter()
            .map(|p| p.display().to_string())
            .collect();
        let good = [
            "mini/more.webp",
            "mini/2024.leto/reka.webp",
            "mini/.skica.webp",
        ];
        assert_eq!(shown[..3], good);
        assert_eq!(shown[3], "/tmp/a.webp");

        let found = checked::targets(root, &paths());
        let shown: Vec<Option<&str>> = found
            .iter()
            .map(|p| p.as_deref().and_then(Path::to_str))
            .collect();
        assert_eq!(shown, [Some(good[0]), Some(good[1]), Some(good[2]), None]);
    }

    /// Ono što provera propusti ostaje ispod foldera, za sve nazive od
    /// najviše četiri dela, sa korenom i bez njega.
    #[test]
    fn checked_never_leaves_the_folder() {
        let parts = ["a", "b.jpg", ".skrivena", "..x", "..", ".", ""];
        let (mut passed, mut refused) = (0, 0);
        for n in 1..=4_u32 {
            for mut code in 0..parts.len().pow(n) {
                let mut picked = Vec::new();
                for _ in 0..n {
                    picked.push(parts[code % parts.len()]);
                    code /= parts.len();
                }
                let name = picked.join("/");
                let Some(full) = checked::target(Path::new("mini"), Path::new(&name)) else {
                    refused += 1;
                    continue;
                };
                passed += 1;
                let mut left = full.components();
                assert_eq!(left.next(), Some(Component::Normal("mini".as_ref())));
                assert!(left.clone().next().is_some(), "{name}");
                assert!(left.all(|c| matches!(c, Component::Normal(_))), "{name}");
                assert_eq!(full.extension(), Some("webp".as_ref()));
                assert_eq!(full, joined::target(Path::new("mini"), Path::new(&name)));
            }
        }
        assert!(passed > 100 && refused > 100);
    }

    #[test]
    fn join_rules() {
        // Kosa crta na kraju foldera ne smeta, a apsolutna putanja zameni sve.
        for root in ["mini", "mini/"] {
            assert_eq!(Path::new(root).join("a.jpg").to_str(), Some("mini/a.jpg"));
            // Napisano pravo u pozivu, clippy bi ovo prijavio.
            let whole = Path::new("/a.jpg");
            assert_eq!(Path::new(root).join(whole).to_str(), Some("/a.jpg"));
        }
        let mut path = PathBuf::from("mini");
        path.push("/a.jpg");
        assert_eq!(path.to_str(), Some("/a.jpg"));
        // `..` se ne razrešava, samo se dopiše.
        assert_eq!(Path::new("mini").join("../a").to_str(), Some("mini/../a"));
        // Prazan naziv: promenio bi se sam folder.
        let empty = joined::target(Path::new("mini"), Path::new(""));
        assert_eq!(empty.to_str(), Some("mini.webp"));
        assert_eq!(checked::target(Path::new("mini"), Path::new("")), None);
    }

    /// Obično ime od kog nov nastavak napravi `..`. Provera samog naziva
    /// bi ga propustila, pa se proverava dobijeno.
    #[test]
    fn extension_can_make_a_parent() {
        let name = Path::new("..x");
        assert_eq!(
            name.components().next(),
            Some(Component::Normal("..x".as_ref()))
        );
        assert_eq!(name.file_stem(), Some(".".as_ref()));
        assert_eq!(name.with_extension("webp").to_str(), Some(".."));
        let root = Path::new("mini");
        assert_eq!(joined::target(root, name).to_str(), Some("mini/.."));
        assert_eq!(checked::target(root, name), None);
        assert_eq!(name.with_added_extension("webp").to_str(), Some("..x.webp"));
    }

    #[test]
    fn extension_rules() {
        let ext = |name| Path::new(name).extension().and_then(|e| e.to_str());
        assert_eq!(ext("more.jpg"), Some("jpg"));
        assert_eq!(ext("2024.leto/reka"), None);
        assert_eq!(ext(".skica"), None);
        assert_eq!(ext("arhiva.tar.gz"), Some("gz"));
        let with = |name| Path::new(name).with_extension("webp");
        // Broj verzije liči na nastavak, pa ga zamena pojede.
        assert_eq!(with("v1.2").to_str(), Some("v1.webp"));
        // Dve slike sa istim ciljem: druga bi prepisala prvu.
        assert_eq!(with("more.jpg"), with("more.png"));
        // Dodavanje umesto zamene.
        let added = |name| Path::new(name).with_added_extension("webp");
        assert_eq!(added("v1.2").to_str(), Some("v1.2.webp"));
        assert_ne!(added("more.jpg"), added("more.png"));
    }

    /// Slika „Poređenje po delovima“.
    #[test]
    fn compared_by_parts() {
        assert_ne!("mini//a.jpg", "mini/a.jpg");
        assert_eq!(Path::new("mini//a.jpg"), Path::new("mini/a.jpg"));
        assert_eq!(Path::new("mini/./a.jpg"), Path::new("mini/a.jpg"));
        assert!("mini2/a.jpg".starts_with("mini"));
        assert!(!Path::new("mini2/a.jpg").starts_with("mini"));
        assert!(Path::new("mini/a.jpg").starts_with("mini/"));
        // `..` ostaje deo, pa ovo prolazi iako vodi napolje.
        assert!(Path::new("mini/../tajna").starts_with("mini"));
    }

    /// Slika „Ime koje nije tekst“, sa pravim fajlom.
    #[cfg(unix)]
    #[test]
    fn name_that_is_not_utf8() {
        use std::ffi::OsStr;
        use std::fs;
        use std::os::unix::ffi::OsStrExt;
        let name = Path::new(OsStr::from_bytes(b"mor\xE9.jpg"));
        assert_eq!(name.to_str(), None);
        assert_eq!(name.to_string_lossy(), "mor\u{FFFD}.jpg");
        let made = checked::target(Path::new("mini"), name).unwrap();
        assert_eq!(made.as_os_str().as_bytes(), b"mini/mor\xE9.webp");

        let folder = format!("pat_path_not_string_{}", std::process::id());
        let folder = std::env::temp_dir().join(folder);
        fs::create_dir_all(&folder).unwrap();
        fs::write(folder.join(name), "slika").unwrap();
        // Zamenski znak pravi drugo ime, a takvog fajla nema.
        let lossy = folder.join(&*name.to_string_lossy());
        let seen = (folder.join(name).exists(), lossy.exists());
        fs::remove_dir_all(&folder).unwrap();
        assert_eq!(seen, (true, false));
    }
}
