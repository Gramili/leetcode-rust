//! Stablo slova, pa silazak niz njega od svakog mesta u tekstu.
//! Vreme O(M + n · L), gde je L najduža reč, dodatna memorija O(M).

pub fn find_all(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    // Čvor je početak neke reči; reči sa istim početkom dele čvorove.
    #[derive(Default)]
    struct Node {
        next: Vec<(u8, usize)>, // slovo i čvor u koji vodi
        words: Vec<usize>,      // reči koje se ovde završavaju
    }
    fn child(node: &Node, byte: u8) -> Option<usize> {
        let edge = node.next.iter().find(|edge| edge.0 == byte)?;
        Some(edge.1)
    }

    let mut nodes = vec![Node::default()];
    let filled = words.iter().enumerate().filter(|(_, w)| !w.is_empty());
    for (w, word) in filled {
        let mut at = 0;
        for byte in word.bytes() {
            at = child(&nodes[at], byte).unwrap_or_else(|| {
                let new = nodes.len();
                nodes[at].next.push((byte, new));
                nodes.push(Node::default());
                new
            });
        }
        nodes[at].words.push(w);
    }

    let mut found = Vec::new();
    for start in 0..text.len() {
        // Svako mesto kreće od korena, pa isto slovo teksta čita onoliko
        // puta koliko silazaka preko njega prođe.
        let mut at = 0;
        for &byte in &text.as_bytes()[start..] {
            let Some(to) = child(&nodes[at], byte) else {
                break;
            };
            at = to;
            found.extend(nodes[at].words.iter().map(|&w| (start, w)));
        }
    }
    // Nađeno je redom po početku, a dogovor je redom po kraju.
    found.sort_by_key(|&(start, w)| (start + words[w].len(), start, w));
    found
}
