//! Podele sufiksa, od kraja ka početku: sve podele teksta od mesta i
//! nastaju kad se ispred svake podele od mesta j stavi palindrom [i, j).
//! Vreme O(n · 2ⁿ), memorija O(n · 2ⁿ): čuva podele svih sufiksa.

pub fn partition(s: String) -> Vec<Vec<String>> {
    let bytes = s.as_bytes();
    let n = bytes.len();
    // ways[i]: sve podele sufiksa s[i..]. Prazan sufiks ima jednu, praznu.
    let mut ways: Vec<Vec<Vec<String>>> = vec![Vec::new(); n + 1];
    ways[n].push(Vec::new());

    for i in (0..n).rev() {
        let mut here = Vec::new();
        for j in i + 1..=n {
            let part = &bytes[i..j];
            if !part.iter().eq(part.iter().rev()) {
                continue;
            }
            // Svaka podela ostatka dobija ovaj deo na početku.
            for rest in &ways[j] {
                let mut parts = Vec::with_capacity(rest.len() + 1);
                parts.push(s[i..j].to_string());
                parts.extend(rest.iter().cloned());
                here.push(parts);
            }
        }
        ways[i] = here;
    }
    // Ostali sufiksi više ne trebaju; uzima se samo odgovor za ceo tekst.
    std::mem::take(&mut ways[0])
}
