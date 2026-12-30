//! LeetCode 388: Longest Absolute File Path.
//! https://leetcode.com/problems/longest-absolute-file-path/
//!
//! Tekst opisuje foldere i fajlove, po jedan u redu, a broj tabulatora na
//! početku reda je dubina. Vrati dužinu najdužeg puta do nekog fajla, gde su
//! imena spojena kosom crtom, ili 0 ako fajlova nema. Fajl je ime sa tačkom.
//! Tekst ima od 1 do 10.000 znakova: slova, cifre, tačke, razmaci, prelomi
//! reda i tabulatori.

pub mod by_depth;
pub mod full_path;
pub mod length_stack;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("full_path", full_path::length_longest_path),
    ("length_stack", length_stack::length_longest_path),
    ("by_depth", by_depth::length_longest_path),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor: za svaki fajl traži pretke unazad, bez ikakvog pamćenja.
    fn by_looking_back(input: &str) -> i32 {
        let rows: Vec<(usize, &str)> = input
            .split('\n')
            .map(|line| {
                let depth = line.chars().take_while(|&c| c == '\t').count();
                (depth, &line[depth..])
            })
            .collect();
        let mut longest = 0;
        for (i, &(mut depth, name)) in rows.iter().enumerate() {
            if !name.contains('.') {
                continue;
            }
            let mut length = name.len();
            for &(above, folder) in rows[..i].iter().rev() {
                if above < depth {
                    length += folder.len() + 1;
                    depth = above;
                }
            }
            longest = longest.max(length);
        }
        longest as i32
    }

    fn check(input: &str, expected: i32) {
        assert_eq!(by_looking_back(input), expected, "uzor: {input:?}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(input.to_string()), expected, "{name}: {input:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("dir\n\tsubdir1\n\tsubdir2\n\t\tfile.ext", 20);
        let second = "dir\n\tsubdir1\n\t\tfile1.ext\n\t\tsubsubdir1\n\tsubdir2\n\t\tsubsubdir2\n\t\t\tfile2.ext";
        check(second, 32);
        check("a", 0);
    }

    #[test]
    fn small_cases() {
        // fajl bez foldera nema kosu crtu
        check("a.b", 3);
        check("file1.txt\nfile2.txt\nlongfile.txt", 12);
        // folderi bez ijednog fajla
        check("a\n\tb\n\t\tc", 0);
        // tačka na početku i više tačaka
        check("d\n\t.env\n\tx.tar.gz", 10);
    }

    #[test]
    fn spaces_belong_to_the_name() {
        check("my docs\n\tto do.txt", "my docs/to do.txt".len() as i32);
        // razmaci na početku imena nisu uvlačenje
        check("dir\n    a.txt", 9);
        check("dir\n\t  a.txt", "dir/  a.txt".len() as i32);
    }

    #[test]
    fn going_back_up() {
        // povratak za tri nivoa odjednom
        check("a\n\tbb\n\t\tccc\n\t\t\tdddd\n\te.f", 5);
        // plići koren iza dubljeg: dužina starog foldera ne sme da ostane
        check("longname\n\tx\nb\n\tc.d", 5);
        // posle povratka opet dublje, kroz drugi folder
        check("a\n\tlonger\n\t\tx.y\n\tb\n\t\tlonger.y", 12);
        check("a\n\tb\n\t\tc.d\nlong\n\tq\n\t\tr.s", 10);
    }

    #[test]
    fn longest_is_not_deepest() {
        check("a\n\tb\n\t\tc\n\t\t\td.e\nveryverylong.name", 17);
    }

    /// 10.000 znakova: najdublji lanac, najduže ime, i dugačak folder sa
    /// mnogo fajlova.
    #[test]
    fn largest_allowed() {
        let mut deep = String::from("a");
        let mut depth = 0;
        while deep.len() + depth + 3 + 2 <= 10_000 {
            depth += 1;
            deep.push_str(&format!("\n{}a", "\t".repeat(depth)));
        }
        check(&deep, 0);
        assert_eq!(depth, 138);
        // Kad poslednji red postane fajl a.b, put ima sva imena.
        let deep_file = deep + ".b";
        check(&deep_file, 2 * depth as i32 + 3);

        check(&format!("{}.b", "a".repeat(9_998)), 10_000);

        let mut wide = "x".repeat(5_000);
        while wide.len() + 5 <= 10_000 {
            wide.push_str("\n\ta.b");
        }
        check(&wide, 5_004);
    }

    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..20_000 {
            let mut lines = Vec::new();
            // Najveća dubina koju sledeći red sme da ima.
            let mut room = 0;
            for _ in 0..1 + next(12) {
                let depth = next(room + 1);
                let mut name: String = (0..1 + next(6))
                    .map(|_| ['a', 'B', '7', ' '][next(4)])
                    .collect();
                room = depth + 1;
                if next(3) == 0 {
                    name.insert(next(name.len() + 1), '.');
                    room = depth;
                }
                lines.push("\t".repeat(depth) + &name);
            }
            let input = lines.join("\n");
            check(&input, by_looking_back(&input));
        }
    }
}
