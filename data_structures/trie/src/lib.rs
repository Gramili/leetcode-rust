//! Trie od nule: uređen niz reči, stablo sa 26 grana po čvoru, i zbijeno
//! stablo, u kome grana nosi više slova.

pub mod letters;
pub mod radix;
pub mod sorted;

#[cfg(test)]
mod tests {
    use super::{letters, radix, sorted};
    use std::collections::BTreeSet;

    fn next(seed: &mut u64) -> u64 {
        *seed ^= *seed << 13;
        *seed ^= *seed >> 7;
        *seed ^= *seed << 17;
        *seed
    }

    /// Nasumična reč od zadatih slova, od nule do `longest` njih.
    fn word(seed: &mut u64, alphabet: &[char], longest: u64) -> String {
        let len = next(seed) % (longest + 1);
        (0..len)
            .map(|_| alphabet[next(seed) as usize % alphabet.len()])
            .collect()
    }

    macro_rules! same_as_std {
        ($words:ty, $alphabet:expr, $longest:expr, $steps:expr) => {{
            let (mut ours, mut std) = (<$words>::new(), BTreeSet::new());
            let mut seed = 5;
            for _ in 0..$steps {
                let w = word(&mut seed, $alphabet, $longest);
                let p = word(&mut seed, $alphabet, $longest / 2);
                if next(&mut seed) % 4 == 0 {
                    let new = std.insert(w.clone());
                    assert_eq!(ours.insert(&w), new, "{w}");
                }
                assert_eq!(ours.contains(&w), std.contains(&w), "{w}");
                let from = || std.range(p.clone()..);
                let all = || from().take_while(|w| w.starts_with(&p));
                assert_eq!(ours.len(), std.len());
                assert_eq!(ours.count(&p), all().count(), "{p}");
                let few: Vec<String> = all().take(5).cloned().collect();
                assert_eq!(ours.first(&p, 5), few, "{p}");
            }
            ours
        }};
    }

    #[test]
    fn sorted_matches_std() {
        same_as_std!(sorted::Words, &['a', 'b'], 10, 20_000);
        same_as_std!(sorted::Words, &['a', 'm', 'z'], 5, 20_000);
        same_as_std!(sorted::Words, &['č', 'ć', 'a'], 5, 10_000);
    }

    #[test]
    fn letters_match_std() {
        same_as_std!(letters::Words, &['a', 'b'], 10, 20_000);
        same_as_std!(letters::Words, &['a', 'm', 'z'], 5, 20_000);
    }

    /// Slova „č“ i „ć“ dele prvi bajt, pa grana ume da se preseče u
    /// sredini slova. Cele reči i tada izlaze ispravne.
    #[test]
    fn radix_matches_std() {
        same_as_std!(radix::Words, &['a', 'b'], 10, 20_000).check();
        same_as_std!(radix::Words, &['a', 'm', 'z'], 5, 20_000).check();
        same_as_std!(radix::Words, &['č', 'ć', 'a'], 5, 10_000).check();
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        macro_rules! check {
            ($words:ty) => {{
                let mut t = <$words>::new();
                for w in ["put", "putnik", "puter", "pun", "most"] {
                    assert!(t.insert(w));
                }
                assert!(!t.insert("put"));
                assert_eq!(t.first("put", 9), ["put", "puter", "putnik"]);
                assert_eq!(t.count("pu"), 4);
                assert!(t.contains("put") && !t.contains("pu"));
                t
            }};
        }
        check!(sorted::Words);
        assert_eq!(check!(letters::Words).nodes(), 14);
        assert_eq!(check!(radix::Words).nodes(), 7);
    }

    /// Strana slova u upitu ne ruše stablo slova.
    #[test]
    fn foreign_letters() {
        let mut t = letters::Words::new();
        t.insert("a");
        assert!(!t.contains("A") && !t.contains("č") && t.count("{") == 0);
    }

    /// Brojevi iz odeljka o memoriji.
    #[test]
    fn node_size() {
        assert_eq!(size_of::<([u32; 26], u32, bool)>(), 112);
        assert_eq!(size_of::<(u32, u32, Vec<(u8, u32)>, u32, bool)>(), 40);
        assert_eq!(size_of::<String>(), 24);
    }
}
