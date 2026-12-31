//! Cached sort key: imena fajlova po reči i broju, sa ključem koji se pravi
//! za svako poređenje, delovima koji se samo gledaju, i ključem koji se pamti.
//!
//! `sort_by_key` ne prima ključ koji pokazuje u element, kad je element
//! vlasnik teksta (poruka je „lifetime may not live long enough“):
//!
//! ```compile_fail
//! let mut names = vec!["b".to_string(), "a".to_string()];
//! names.sort_by_key(|name| name.as_str());
//! ```

pub mod borrowed;
pub mod cached;
pub mod every_compare;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;

    const PAGE: [&str; 6] = ["slika10", "Slika2", "logo", "slika1", "Plan3", "plan12"];

    fn sorted(sort: fn(&mut [&str]), names: &[&'static str]) -> Vec<&'static str> {
        let mut names = names.to_vec();
        sort(&mut names);
        names
    }

    #[test]
    fn page_example() {
        let want = ["logo", "Plan3", "plan12", "slika1", "Slika2", "slika10"];
        for sort in [every_compare::sort, borrowed::sort, cached::sort] {
            assert_eq!(sorted(sort, &PAGE), want);
        }
        // Običan sort: velika slova prva, a slika10 ispred slika2.
        let mut plain = PAGE;
        plain.sort();
        assert_eq!(
            plain,
            ["Plan3", "Slika2", "logo", "plan12", "slika1", "slika10"]
        );
    }

    /// Koliko puta se napravi ključ: sort_by_key, pa sort_by_cached_key.
    fn keys_built(names: &[&str]) -> (usize, usize) {
        let built = Cell::new(0);
        let count = |name: &&str| {
            built.set(built.get() + 1);
            cached::key(name)
        };
        let (mut a, mut b) = (names.to_vec(), names.to_vec());
        a.sort_by_key(count);
        let every = built.replace(0);
        b.sort_by_cached_key(count);
        assert_eq!(a, b);
        (every, built.get())
    }

    /// Poređenja sa slike: umetanje, kakvo sort radi za kratke nizove.
    fn insertion_compares(names: &[&str]) -> usize {
        let (mut now, mut compares) = (names.to_vec(), 0);
        for i in 1..now.len() {
            for at in (1..=i).rev() {
                compares += 1;
                if cached::key(now[at]) >= cached::key(now[at - 1]) {
                    break;
                }
                now.swap(at, at - 1);
            }
        }
        compares
    }

    /// Brojači sa slike, za sve primere iz menija.
    #[test]
    fn keys_on_the_picture() {
        assert_eq!(keys_built(&PAGE), (28, 6));
        for text in [
            "slika10, Slika2, logo, slika1, Plan3, plan12",
            "a1, a2, a3, a4, a5, a6",
            "a6, a5, a4, a3, a2, a1",
            "Plan7, plan7, PLAN7",
            "b2, a10",
        ] {
            let names: Vec<&str> = text.split(", ").collect();
            let compares = insertion_compares(&names);
            assert_eq!(keys_built(&names), (2 * compares, names.len()), "{text}");
        }
        // Jedno ime: nema poređenja, pa ni jedan ključ.
        assert_eq!(keys_built(&["a1"]), (0, 0));
    }

    /// Imena kakva pravi merenje: nekoliko reči i slučajni brojevi.
    fn many(n: usize) -> Vec<String> {
        let mut seed = 1_u32;
        (0..n)
            .map(|_| {
                seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
                let word = ["slika", "Slika", "plan", "Racun"][(seed >> 20) as usize % 4];
                format!("{word}{}", (seed >> 8) % 5000)
            })
            .collect()
    }

    #[test]
    fn many_names_agree() {
        for n in (0..60).chain([1000]) {
            let owned = many(n);
            let names: Vec<&str> = owned.iter().map(String::as_str).collect();
            let run = |sort: fn(&mut [&str])| {
                let mut names = names.clone();
                sort(&mut names);
                names.into_iter().map(str::to_string).collect::<Vec<_>>()
            };
            let want = run(every_compare::sort);
            assert_eq!(run(borrowed::sort), want);
            assert_eq!(run(cached::sort), want);
        }
    }

    /// Slika „Struktura“: broj ključeva po dužini niza.
    #[test]
    fn keys_grow() {
        for (n, least, most) in [(10, 30, 90), (100, 900, 1600), (1000, 14_000, 24_000)] {
            let owned = many(n);
            let names: Vec<&str> = owned.iter().map(String::as_str).collect();
            let (every, cached) = keys_built(&names);
            assert_eq!(cached, n);
            assert!((least..=most).contains(&every), "{n}: {every}");
        }
    }

    /// Već uređen niz: poređenja ima samo n - 1.
    #[test]
    fn sorted_input() {
        let owned: Vec<String> = (0..1000).map(|i| format!("a{i}")).collect();
        let names: Vec<&str> = owned.iter().map(String::as_str).collect();
        assert_eq!(keys_built(&names), (2 * 999, 1000));
    }

    /// Slika „Rešenje“: ključ koji se promeni između dva pitanja.
    #[test]
    fn key_that_changes() {
        // Veličine fajlova: b naraste čim se prvi put pročita.
        let reads = Cell::new(0);
        let size = |name: &&str| match *name {
            "a" => 5,
            "b" => {
                reads.set(reads.get() + 1);
                if reads.get() == 1 { 3 } else { 9 }
            }
            _ => 7,
        };
        let mut files = ["a", "c", "b"];
        files.sort_by_key(size);
        // Ispred c je stao sa 3, a iza a sa 9. Po jednoj meri bi bio prvi,
        // po drugoj poslednji, a ovde je u sredini.
        assert_eq!((files, reads.get()), (["a", "b", "c"], 2));
        reads.set(0);
        let mut files = ["a", "c", "b"];
        files.sort_by_cached_key(size);
        assert_eq!((files, reads.get()), (["b", "a", "c"], 1));
    }

    /// Kad treba samo najmanji, niz se ne ređa, i ključ se pravi jednom.
    #[test]
    fn only_the_smallest() {
        let built = Cell::new(0);
        let first = PAGE.iter().min_by_key(|name| {
            built.set(built.get() + 1);
            cached::key(name)
        });
        assert_eq!((first, built.get()), (Some(&"logo"), 6));
    }
}
