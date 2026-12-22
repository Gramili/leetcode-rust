//! Zbirovi dužina: kraj reda binarnom pretragom, mesto reči formulom.
//! Vreme O(k · n), dodatna memorija O(n), bez rezultata.

pub fn full_justify(words: Vec<String>, max_width: i32) -> Vec<String> {
    let (n, width) = (words.len(), max_width as usize);

    // place[i] je mesto i-te reči kad bi sve stajale u jednom beskrajnom
    // redu, sa po jednim razmakom. Poslednji broj je mesto iza svih.
    let mut place = Vec::with_capacity(n + 1);
    place.push(0);
    for word in &words {
        place.push(place[place.len() - 1] + word.len() + 1);
    }

    let mut lines = Vec::new();
    let mut start = 0;
    while start < n {
        // Red koji počinje rečju start sme da dopre do limit. Jedinica je
        // razmak iza poslednje reči, koji ne mora da stane.
        let limit = place[start] + width + 1;

        // Mesta su uređena, pa se prva reč koja ne staje traži
        // binarnom pretragom.
        let end = start + place[start + 1..].partition_point(|&at| at <= limit);

        let gaps = end - start - 1;
        let (space, wider) = if end == n || gaps == 0 {
            // Poslednji red, ili jedna reč: po jedan razmak.
            (1, 0)
        } else {
            let letters = place[end] - place[start] - (end - start);
            ((width - letters) / gaps, (width - letters) % gaps)
        };

        // Red je od početka pun razmaka, pa se upisuju samo slova.
        let mut line = vec![b' '; width];
        for (k, word) in words[start..end].iter().enumerate() {
            // Levo od k-te reči su slova prethodnih i k praznina, od
            // kojih je najviše wider šire za jedan razmak.
            let letters = place[start + k] - place[start] - k;
            let at = letters + k * space + k.min(wider);
            line[at..at + word.len()].copy_from_slice(word.as_bytes());
        }
        // Upisane su cele reči i razmaci, pa je tekst uvek ispravan.
        lines.push(String::from_utf8(line).expect("ispravan tekst"));
        start = end;
    }
    lines
}
