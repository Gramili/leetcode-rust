//! Svi zapisi čiji ključ počinje zadatim tekstom: dopunjavanje pri kucanju,
//! pretraga imena, svi fajlovi u folderu, svi ključevi „korisnik:42:“.
//!
//! Osnova je uređenost: ključevi sa istim početkom stoje jedan do drugog, pa
//! je odgovor neprekidan opseg. `PrefixIndex` je uređen niz, za spisak koji
//! se ne menja. `with_prefix` je isto nad `BTreeMap`, kad se zapisi dodaju i
//! brišu. `PrefixTrie` služi obrnutom pitanju: kojim najdužim poznatim
//! ključem počinje ovaj tekst (pozivni broj, ruta, pravilo za putanju).
//!
//! Sve poredi tekst bajt po bajt. To je ispravno za svaki UTF-8 tekst, ali
//! „Č“ i „č“, ili „č“ i „c“, nisu isto. Ako treba da budu, i ključ pri
//! ubacivanju i ono što korisnik kuca prvo prođu kroz `search_key`.

use std::collections::BTreeMap;
use std::ops::Bound::{Included, Unbounded};

/// Zapisi uređeni po ključu. Pravi se jednom, O(n log n), a zatim se samo
/// pita. Isti ključ sme da se ponovi (dva čoveka sa istim imenom).
pub struct PrefixIndex<T> {
    entries: Vec<(String, T)>,
}

impl<T> PrefixIndex<T> {
    pub fn new(items: impl IntoIterator<Item = (String, T)>) -> Self {
        let mut entries: Vec<(String, T)> = items.into_iter().collect();
        // Stabilno: zapisi sa istim ključem ostaju u redosledu iz ulaza.
        entries.sort_by(|a, b| a.0.cmp(&b.0));
        Self { entries }
    }

    /// Svi zapisi čiji ključ počinje sa `prefix`, po redu ključa. Isečak, bez
    /// kopiranja; prvih deset je `.iter().take(10)`, a broj je `.len()`.
    /// Prazan `prefix` daje sve. O(log n) poređenja.
    pub fn matches(&self, prefix: &str) -> &[(String, T)] {
        let from = self
            .entries
            .partition_point(|(key, _)| key.as_str() < prefix);
        let rest = &self.entries[from..];
        &rest[..rest.partition_point(|(key, _)| key.starts_with(prefix))]
    }
}

/// Isto nad mapom koja se menja: svi parovi čiji ključ počinje sa `prefix`,
/// po redu ključa. Lenjo, pa `take(10)` ne prolazi kroz ostale.
pub fn with_prefix<'a, V>(
    map: &'a BTreeMap<String, V>,
    prefix: &'a str,
) -> impl Iterator<Item = (&'a str, &'a V)> {
    map.range::<str, _>((Included(prefix), Unbounded))
        .map(|(key, value)| (key.as_str(), value))
        .take_while(move |(key, _)| key.starts_with(prefix))
}

struct Node<T> {
    /// Deca uređena po bajtu. Većina čvorova ima jedno, pa je mali niz
    /// štedljiviji od mape, a radi za svaki bajt, ne samo za a–z.
    children: Vec<(u8, u32)>,
    value: Option<T>,
}

/// Stablo slova nad bajtovima ključa; čvorovi su u jednom nizu.
pub struct PrefixTrie<T> {
    nodes: Vec<Node<T>>,
}

impl<T> Default for PrefixTrie<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T> PrefixTrie<T> {
    pub fn new() -> Self {
        let root = Node {
            children: Vec::new(),
            value: None,
        };
        Self { nodes: vec![root] }
    }

    /// Upiše vrednost; vraća staru ako je ključ već postojao.
    pub fn insert(&mut self, key: &str, value: T) -> Option<T> {
        let mut at = 0;
        for byte in key.bytes() {
            let found = self.nodes[at].children.binary_search_by_key(&byte, |c| c.0);
            at = match found {
                Ok(i) => self.nodes[at].children[i].1 as usize,
                Err(i) => {
                    let new = self.nodes.len();
                    let number = u32::try_from(new).expect("previše čvorova");
                    self.nodes[at].children.insert(i, (byte, number));
                    self.nodes.push(Node {
                        children: Vec::new(),
                        value: None,
                    });
                    new
                }
            };
        }
        self.nodes[at].value.replace(value)
    }

    fn child(&self, at: usize, byte: u8) -> Option<usize> {
        let children = &self.nodes[at].children;
        let i = children.binary_search_by_key(&byte, |c| c.0).ok()?;
        Some(children[i].1 as usize)
    }

    /// Najduži upisan ključ kojim `text` počinje, i njegova vrednost. Jedan
    /// silazak, bez obzira na broj ključeva.
    pub fn longest_prefix_of<'a>(&self, text: &'a str) -> Option<(&'a str, &T)> {
        let mut at = 0;
        let mut best = self.nodes[0].value.as_ref().map(|value| ("", value));
        for (i, byte) in text.bytes().enumerate() {
            let Some(next) = self.child(at, byte) else {
                break;
            };
            at = next;
            if let Some(value) = &self.nodes[at].value {
                // Vrednost stoji samo na kraju celog ključa, pa sečenje ovde
                // nikad ne pada usred znaka.
                best = Some((&text[..=i], value));
            }
        }
        best
    }

    /// Prvih `limit` vrednosti čiji ključ počinje sa `prefix`, po redu ključa.
    /// Za samo ovo pitanje uzmi `PrefixIndex` ili `with_prefix`.
    pub fn matches(&self, prefix: &str, limit: usize) -> Vec<&T> {
        let mut out = Vec::new();
        let mut at = 0;
        for byte in prefix.bytes() {
            match self.child(at, byte) {
                Some(next) => at = next,
                None => return out,
            }
        }
        let mut waiting = vec![at];
        while out.len() < limit {
            let Some(at) = waiting.pop() else { break };
            let node = &self.nodes[at];
            out.extend(&node.value);
            waiting.extend(node.children.iter().rev().map(|c| c.1 as usize));
        }
        out
    }
}

/// Oblik za poređenje: mala slova, bez naših kvačica. „Šećer“, „SEĆER“ i
/// „secer“ daju isto, a „đ“ postaje „dj“. Znaci za naglasak koji stoje
/// posebno (umeju tako da stignu u imenima fajlova) se preskaču. Za druga
/// pisma i jezike treba prava biblioteka za Unicode.
pub fn search_key(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for c in text.chars().flat_map(char::to_lowercase) {
        match c {
            'č' | 'ć' => out.push('c'),
            'š' => out.push('s'),
            'ž' => out.push('z'),
            'đ' => out.push_str("dj"),
            '\u{300}'..='\u{36F}' => {}
            _ => out.push(c),
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    fn index(keys: &[&str]) -> PrefixIndex<usize> {
        PrefixIndex::new(keys.iter().enumerate().map(|(i, k)| (k.to_string(), i)))
    }

    fn found<'a>(index: &'a PrefixIndex<usize>, prefix: &str) -> Vec<&'a str> {
        index.matches(prefix).iter().map(|e| e.0.as_str()).collect()
    }

    #[test]
    fn index_gives_a_range() {
        let index = index(&["bat", "apple", "app", "apt", "b"]);
        assert_eq!(found(&index, "ap"), ["app", "apple", "apt"]);
        assert_eq!(found(&index, "app"), ["app", "apple"]);
        assert_eq!(found(&index, "apples"), [""; 0]);
        assert_eq!(found(&index, "zz"), [""; 0]);
        assert_eq!(found(&index, "").len(), 5);
        assert!(PrefixIndex::<()>::new([]).matches("a").is_empty());
    }

    #[test]
    fn equal_keys_stay_in_input_order() {
        let index = index(&["ana", "bob", "ana"]);
        let places: Vec<usize> = index.matches("an").iter().map(|e| e.1).collect();
        assert_eq!(places, [0, 2]);
    }

    #[test]
    fn folder_needs_its_separator() {
        let index = index(&["/home/ana/a.txt", "/home/anabela/b.txt"]);
        assert_eq!(found(&index, "/home/ana").len(), 2);
        assert_eq!(found(&index, "/home/ana/"), ["/home/ana/a.txt"]);
    }

    #[test]
    fn text_outside_ascii() {
        // Bajtovi: „č“ je iza „z“, ali opseg je i dalje neprekidan.
        let names = ["čačak", "zemun", "čuprija", "cerak", "日本", "日光"];
        let index = index(&names);
        assert_eq!(found(&index, "č"), ["čačak", "čuprija"]);
        assert_eq!(found(&index, "日"), ["日光", "日本"]);
        assert_eq!(found(&index, "c"), ["cerak"]);

        let by_key = PrefixIndex::new(names.iter().map(|n| (search_key(n), *n)));
        let hits: Vec<&str> = by_key
            .matches(&search_key("Č"))
            .iter()
            .map(|e| e.1)
            .collect();
        assert_eq!(hits, ["čačak", "cerak", "čuprija"]);
    }

    #[test]
    fn search_key_folds() {
        assert_eq!(search_key("ŠEĆER"), "secer");
        assert_eq!(search_key("Đorđe"), "djordje");
        // „č“ iz dva dela: slovo i kvačica posebno.
        assert_eq!(search_key("c\u{30C}aj"), search_key("čaj"));
    }

    #[test]
    fn longest_known_prefix() {
        let mut codes = PrefixTrie::new();
        for (code, place) in [
            ("381", "Srbija"),
            ("38111", "Beograd"),
            ("38121", "Novi Sad"),
        ] {
            assert_eq!(codes.insert(code, place), None);
        }
        assert_eq!(
            codes.longest_prefix_of("38111234567"),
            Some(("38111", &"Beograd"))
        );
        // Put ide dalje, do „3811“, ali tu nijedan ključ ne završava.
        assert_eq!(
            codes.longest_prefix_of("38118123"),
            Some(("381", &"Srbija"))
        );
        assert_eq!(codes.longest_prefix_of("49"), None);
        assert_eq!(codes.insert("381", "RS"), Some("Srbija"));
        // Prazan ključ je podrazumevana vrednost.
        codes.insert("", "svet");
        assert_eq!(codes.longest_prefix_of("49"), Some(("", &"svet")));
        assert_eq!(codes.longest_prefix_of(""), Some(("", &"svet")));
    }

    #[test]
    fn trie_cuts_between_characters() {
        let mut trie = PrefixTrie::new();
        trie.insert("čaj", 1);
        trie.insert("ča", 2);
        assert_eq!(trie.longest_prefix_of("čačak"), Some(("ča", &2)));
        // „ć“ i „č“ dele prvi bajt, ali ne i ceo znak.
        assert_eq!(trie.longest_prefix_of("ćao"), None);
    }

    #[test]
    fn all_agree_with_a_plain_scan() {
        let mut seed = 0x9E37_79B9_7F4A_7C15_u64;
        let mut text = || {
            let mut out = String::new();
            loop {
                seed ^= seed << 13;
                seed ^= seed >> 7;
                seed ^= seed << 17;
                match (seed >> 20) % 6 {
                    0 | 1 => return out,
                    n => out.push(['a', 'b', 'č', 'ć'][n as usize - 2]),
                }
            }
        };
        for _ in 0..300 {
            let mut map = BTreeMap::new();
            let mut trie = PrefixTrie::new();
            for i in 0..30 {
                let key = text();
                assert_eq!(trie.insert(&key, i), map.insert(key, i));
            }
            let index = PrefixIndex::new(map.clone());
            for _ in 0..30 {
                let ask = text();
                let scan: Vec<(&str, &i32)> = map
                    .iter()
                    .filter(|(key, _)| key.starts_with(&ask))
                    .map(|(key, value)| (key.as_str(), value))
                    .collect();
                let from_index: Vec<(&str, &i32)> =
                    index.matches(&ask).iter().map(|e| (&*e.0, &e.1)).collect();
                assert_eq!(from_index, scan);
                assert_eq!(with_prefix(&map, &ask).collect::<Vec<_>>(), scan);
                let values: Vec<&i32> = scan.iter().map(|e| e.1).collect();
                assert_eq!(trie.matches(&ask, usize::MAX), values);
                assert_eq!(trie.matches(&ask, 2), values[..values.len().min(2)]);

                let longest = map
                    .iter()
                    .filter(|(key, _)| ask.starts_with(key.as_str()))
                    .max_by_key(|(key, _)| key.len())
                    .map(|(key, value)| (key.as_str(), value));
                assert_eq!(trie.longest_prefix_of(&ask), longest);
            }
        }
    }
}
