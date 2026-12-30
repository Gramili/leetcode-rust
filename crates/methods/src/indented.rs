//! Stablo iz redova koji nose samo dubinu: spisak sa podstavkama, naslovi
//! h1–h6, sastavnica sa kolonom „nivo“, ispis foldera.
//!
//! Redovi moraju da budu onim redom kojim su zapisani: roditelj reda je
//! poslednji raniji red koji je plići od njega.

/// Roditelj svakog reda, kao indeks u ulazu; `None` je koren. O(n).
///
/// Strogo: prvi red je na dubini 0, a svaki sledeći je najviše za jedan
/// dublji od prethodnog. `Err` nosi indeks prvog reda koji preskače nivo.
pub fn parents(depths: impl IntoIterator<Item = usize>) -> Result<Vec<Option<usize>>, usize> {
    // open[d] je poslednji red na dubini d, na putu do tekućeg reda.
    let mut open: Vec<usize> = Vec::new();
    let mut out = Vec::new();
    for (row, depth) in depths.into_iter().enumerate() {
        if depth > open.len() {
            return Err(row);
        }
        // Bez ovoga bi ostao zastareo red iz grane koja je već zatvorena.
        open.truncate(depth);
        out.push(open.last().copied());
        open.push(row);
    }
    Ok(out)
}

/// Isto, a preskočen nivo nije greška: h3 odmah ispod h1 postaje njegovo
/// dete. `width` je bilo koji broj koji raste sa dubinom, pa može da bude i
/// broj razmaka na početku reda. O(n).
pub fn parents_by_width(widths: impl IntoIterator<Item = usize>) -> Vec<Option<usize>> {
    let mut open: Vec<(usize, usize)> = Vec::new();
    let mut out = Vec::new();
    for (row, width) in widths.into_iter().enumerate() {
        while open.last().is_some_and(|&(above, _)| above >= width) {
            open.pop();
        }
        out.push(open.last().map(|&(_, row)| row));
        open.push((width, row));
    }
    out
}

/// Broj znakova `unit` na početku reda, i ostatak reda. Skida se samo `unit`,
/// pa razmaci koji pripadaju imenu ostaju.
pub fn split_indent(line: &str, unit: char) -> (usize, &str) {
    let rest = line.trim_start_matches(unit);
    ((line.len() - rest.len()) / unit.len_utf8(), rest)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Doslovno: unazad do prvog plićeg reda.
    fn by_search(depths: &[usize]) -> Vec<Option<usize>> {
        (0..depths.len())
            .map(|i| (0..i).rev().find(|&j| depths[j] < depths[i]))
            .collect()
    }

    /// Svi nizovi dubina 0–3, dužine do 6.
    fn all_depths() -> impl Iterator<Item = Vec<usize>> {
        (0..=6u32).flat_map(|len| {
            (0..4usize.pow(len)).map(move |code| (0..len).map(|i| code >> (2 * i) & 3).collect())
        })
    }

    #[test]
    fn both_match_the_literal_search() {
        for depths in all_depths() {
            let expected = by_search(&depths);
            assert_eq!(parents_by_width(depths.iter().copied()), expected);
            // Prvi red koji preskače nivo, ako ga ima.
            let bad =
                (0..depths.len()).find(|&i| depths[i] > if i == 0 { 0 } else { depths[i - 1] + 1 });
            assert_eq!(
                parents(depths.iter().copied()),
                bad.map_or(Ok(expected), Err),
                "{depths:?}"
            );
        }
    }

    #[test]
    fn return_over_many_levels() {
        assert_eq!(
            parents([0, 1, 2, 3, 1, 2]),
            Ok(vec![None, Some(0), Some(1), Some(2), Some(0), Some(4)])
        );
    }

    #[test]
    fn indent_keeps_spaces_of_the_name() {
        assert_eq!(
            split_indent("\t\t  moj fajl.txt", '\t'),
            (2, "  moj fajl.txt")
        );
        assert_eq!(split_indent("    a", ' '), (4, "a"));
        assert_eq!(split_indent("", '\t'), (0, ""));
    }

    #[test]
    fn longest_path_as_in_problem_388() {
        for text in [
            "dir\n\tsubdir1\n\tsubdir2\n\t\tfile.ext",
            "a\n\tb\n\t\tc.txt\n\td.longer\ne.x",
            "samo folder",
            "a.b",
        ] {
            let rows: Vec<_> = text.split('\n').map(|l| split_indent(l, '\t')).collect();
            let above = parents(rows.iter().map(|r| r.0)).unwrap();
            let mut length = vec![0; rows.len()];
            for (i, (_, name)) in rows.iter().enumerate() {
                length[i] = name.len() + above[i].map_or(0, |p| length[p] + 1);
            }
            let files = (0..rows.len()).filter(|&i| rows[i].1.contains('.'));
            let longest = files.map(|i| length[i]).max().unwrap_or(0);
            for (name, solve) in leetcode_0388_longest_absolute_file_path::SOLUTIONS {
                assert_eq!(solve(text.to_string()), longest as i32, "{name}");
            }
        }
    }
}
