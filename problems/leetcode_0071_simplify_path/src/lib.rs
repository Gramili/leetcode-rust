//! LeetCode 71: Simplify Path.
//! https://leetcode.com/problems/simplify-path/
//!
//! Skrati apsolutnu putanju fajla: tačka je isti folder, dve tačke su folder
//! iznad, a više kosih crta zaredom vredi kao jedna.

pub mod from_end;
pub mod in_place;
pub mod remove_pairs;
pub mod stack;

pub type Solver = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("remove_pairs", remove_pairs::simplify_path),
    ("stack", stack::simplify_path),
    ("from_end", from_end::simplify_path),
    ("in_place", in_place::simplify_path),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(path: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(path.to_string()), expected, "{name}: {path}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("/home/", "/home");
        check("/home//foo/", "/home/foo");
        check("/home/user/Documents/../Pictures", "/home/user/Pictures");
        check("/../", "/");
        check("/.../a/../b/c/../d/./", "/.../b/d");
    }

    #[test]
    fn root_stays_root() {
        check("/", "/");
        check("///", "/");
        check("/./.", "/");
        check("/../../..", "/");
        check("/a/..", "/");
        check("/a/b/../../..", "/");
    }

    #[test]
    fn above_root_is_ignored_but_not_remembered() {
        // Dve tačke na korenu ne smeju da ponište ime koje dolazi kasnije.
        check("/../a", "/a");
        check("/a/../../b", "/b");
        check("/a/../../../b/c", "/b/c");
    }

    #[test]
    fn dots_inside_names() {
        check("/...", "/...");
        check("/..a/.b/c.", "/..a/.b/c.");
        check("/a../..", "/");
        check("/.git/../a.txt", "/a.txt");
        check("/a/..../..", "/a");
    }

    #[test]
    fn longest_path() {
        check(&"/a".repeat(1_500), &"/a".repeat(1_500));
        check(&format!("{}{}", "/a".repeat(600), "/..".repeat(600)), "/");
        check(
            &format!("/{}", "x".repeat(2_999)),
            &format!("/{}", "x".repeat(2_999)),
        );
    }

    /// Slučajne putanje; tačnost proverava i svojstvo da je rezultat kratak
    /// oblik, i da ponovno skraćivanje ništa ne menja.
    #[test]
    fn random_paths() {
        let mut seed = 7_u64;
        let mut random = move |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        };
        let pool = ["", ".", "..", "..", "a", "bc", "...", ".x", "d_1", "Z"];
        for _ in 0..20_000 {
            let path: String = (0..1 + random(12))
                .map(|_| format!("/{}", pool[random(10) as usize]))
                .collect();
            let expected = remove_pairs::simplify_path(path.clone());
            let bad = |part: &str| matches!(part, "" | "." | "..");
            assert!(expected == "/" || !expected[1..].split('/').any(bad));
            check(&path, &expected);
            check(&expected, &expected);
        }
    }
}
