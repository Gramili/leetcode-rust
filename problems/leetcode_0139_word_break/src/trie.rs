//! Trie i DP unapred: iz svakog dostižnog mesta jedan hod kroz stablo.
//! Vreme O(D + n · L), memorija O(D); D je zbir dužina svih reči.

pub fn word_break(s: String, word_dict: Vec<String>) -> bool {
    /// Čvor stabla: prvo dete, sledeći brat, slovo i kraj reči.
    #[derive(Clone, Copy)]
    struct Node {
        child: u32,
        sibling: u32,
        letter: u8,
        end: bool,
    }
    /// Dete čvora `node` za slovo `letter`, ako postoji. Braće je
    /// najviše 26, pa je ovo i dalje O(1) po slovu.
    fn find(nodes: &[Node], node: usize, letter: u8) -> Option<usize> {
        let mut at = nodes[node].child;
        while at != 0 {
            if nodes[at as usize].letter == letter {
                return Some(at as usize);
            }
            at = nodes[at as usize].sibling;
        }
        None
    }

    // Veza 0 znači „nema“: koren (čvor 0) nikad nije nečije dete.
    let empty = Node {
        child: 0,
        sibling: 0,
        letter: 0,
        end: false,
    };
    let letters: usize = word_dict.iter().map(String::len).sum();
    let mut nodes = Vec::with_capacity(letters + 1);
    nodes.push(empty);
    for word in &word_dict {
        let mut node = 0;
        for &letter in word.as_bytes() {
            node = match find(&nodes, node, letter) {
                Some(next) => next,
                None => {
                    // Novo dete ide na početak spiska braće.
                    let next = nodes.len();
                    let sibling = nodes[node].child;
                    nodes.push(Node {
                        sibling,
                        letter,
                        ..empty
                    });
                    nodes[node].child = next as u32;
                    next
                }
            };
        }
        nodes[node].end = true;
    }

    let s = s.as_bytes();
    // reach[i]: do mesta i se stiže rečima iz rečnika.
    let mut reach = vec![false; s.len() + 1];
    reach[0] = true;
    for start in 0..s.len() {
        if !reach[start] {
            continue;
        }
        // Jedan hod kroz stablo nađe sve reči koje počinju ovde.
        let mut node = 0;
        for (end, &letter) in s.iter().enumerate().skip(start) {
            match find(&nodes, node, letter) {
                Some(next) => node = next,
                // Nijedna reč ne počinje ovim slovima.
                None => break,
            }
            if nodes[node].end {
                reach[end + 1] = true;
            }
        }
    }
    reach[s.len()]
}
