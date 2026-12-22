//! Poređenje i uređivanje brojeva verzija ("1.10.2", "2.0", "1.02").

use std::cmp::Ordering;

/// Jedan deo verzije bez vodećih nula, kao tekst cifara. Duži broj je veći,
/// a iste dužine se porede znak po znak. Zato radi za delove bilo koje
/// dužine (datum-vreme kao revizija) i nikad ne prekorači.
fn part<'a>(version: &'a [u8], at: &mut usize) -> &'a [u8] {
    // posle kraja teksta `at` je iza poslednjeg bajta: deo je prazan, tj. 0
    let start = (*at).min(version.len());
    *at = start;
    while *at < version.len() && version[*at] != b'.' {
        *at += 1;
    }
    let mut digits = &version[start..*at];
    while let [b'0', rest @ ..] = digits {
        digits = rest;
    }
    // preskoči tačku; posle kraja nema šta da se preskoči
    *at += 1;
    digits
}

/// Jedno poređenje, bez pravljenja ičega: dva indeksa kroz bajtove. Deo koji
/// nedostaje vredi 0, pa je "1.0" isto što i "1". Očekuje samo cifre i tačke.
pub fn compare_versions(a: &str, b: &str) -> Ordering {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    let (mut i, mut j) = (0, 0);
    while i < a.len() || j < b.len() {
        let (x, y) = (part(a, &mut i), part(b, &mut j));
        // prvo dužina (bez vodećih nula), pa tek onda cifre
        let order = x.len().cmp(&y.len()).then_with(|| x.cmp(y));
        if order != Ordering::Equal {
            return order;
        }
    }
    Ordering::Equal
}

/// Ključ za uređivanje: delovi kao brojevi, bez nula na kraju, pa su ključevi
/// za "1.0" i "1" jednaki. `None` kad deo nije broj ili ne staje u `u64`.
pub fn version_key(version: &str) -> Option<Vec<u64>> {
    let mut key = version
        .split('.')
        .map(|p| p.parse::<u64>().ok())
        .collect::<Option<Vec<u64>>>()?;
    while key.last() == Some(&0) {
        key.pop();
    }
    Some(key)
}

/// Spisak verzija po redu. Svaka se pretvori u ključ samo jednom
/// (`sort_by_cached_key`), a ne pri svakom od n log n poređenja.
/// Verzije sa neispravnim delom idu na kraj, uz poređenje teksta.
pub fn sort_versions<S: AsRef<str>>(versions: &mut [S]) {
    versions.sort_by_cached_key(|v| match version_key(v.as_ref()) {
        Some(key) => (false, key, String::new()),
        None => (true, Vec::new(), v.as_ref().to_owned()),
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use Ordering::*;

    /// Rešenje iz zadatka 0165, kao poređenje.
    fn leetcode(a: &str, b: &str) -> Ordering {
        let (x, y): (Vec<u64>, Vec<u64>) = (
            a.split('.').map(|p| p.parse().unwrap()).collect(),
            b.split('.').map(|p| p.parse().unwrap()).collect(),
        );
        (0..x.len().max(y.len()))
            .map(|i| x.get(i).unwrap_or(&0).cmp(y.get(i).unwrap_or(&0)))
            .find(|o| *o != Equal)
            .unwrap_or(Equal)
    }

    #[test]
    fn examples() {
        assert_eq!(compare_versions("1.01", "1.001"), Equal);
        assert_eq!(compare_versions("1.0", "1.0.0.0"), Equal);
        assert_eq!(compare_versions("0.1", "1.1"), Less);
        assert_eq!(compare_versions("1.10", "1.9"), Greater);
        // tekst bi rekao obrnuto: "10" < "9"
        assert!("1.10" < "1.9");
        // revizija duža od u64
        let long = "1.202612180000000000000001";
        assert_eq!(
            compare_versions(long, "1.202612180000000000000000"),
            Greater
        );
        assert_eq!(version_key(long), None);
    }

    #[test]
    fn same_as_leetcode() {
        let mut seed = 7u64;
        let mut next = |m: u64| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed % m
        };
        for _ in 0..2_000 {
            let mut make = || {
                let parts = 1 + next(4);
                (0..parts)
                    .map(|_| format!("{:0w$}", next(12), w = next(3) as usize))
                    .collect::<Vec<_>>()
                    .join(".")
            };
            let (a, b) = (make(), make());
            assert_eq!(compare_versions(&a, &b), leetcode(&a, &b), "{a} {b}");
            let same_key = version_key(&a) == version_key(&b);
            assert_eq!(same_key, leetcode(&a, &b) == Equal, "{a} {b}");
        }
    }

    #[test]
    fn sorts() {
        let mut v = vec!["1.10", "1.2", "x", "1.9.1", "1.02", "0.9"];
        sort_versions(&mut v);
        assert_eq!(v, ["0.9", "1.2", "1.02", "1.9.1", "1.10", "x"]);
        // isti redosled kao poređenje par po par (oba su stabilna)
        let mut w = vec!["1.10", "1.2", "1.9.1", "1.02", "0.9"];
        w.sort_by(|a, b| compare_versions(a, b));
        assert_eq!(w, v[..5]);
    }
}
