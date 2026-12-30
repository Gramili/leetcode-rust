//! Trie prostih reči: iz svakog dostižnog mesta jedan hod niz stablo.
//! Vreme O(n log n + D · L), memorija O(D).

pub fn find_all_concatenated_words_in_a_dict(mut words: Vec<String>) -> Vec<String> {
    /// Čvor stabla: prvo dete, sledeći brat, slovo i kraj reči.
    #[derive(Clone, Copy)]
    struct Node {
        child: u32,
        sibling: u32,
        letter: u8,
        end: bool,
    }
    /// Dete čvora `node` za slovo `letter`. Braće je najviše 26.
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
    /// Da li se reč rastavlja na reči koje su već u stablu?
    fn joined(word: &[u8], nodes: &[Node], reach: &mut Vec<bool>) -> bool {
        // reach[k]: do mesta k se stiže rečima iz stabla.
        reach.clear();
        reach.resize(word.len() + 1, false);
        reach[0] = true;
        for start in 0..word.len() {
            if !reach[start] {
                continue;
            }
            // Jedan hod nađe sve reči koje počinju na mestu start.
            let mut node = 0;
            for (at, &letter) in word.iter().enumerate().skip(start) {
                match find(nodes, node, letter) {
                    Some(next) => node = next,
                    None => break,
                }
                if nodes[node].end {
                    reach[at + 1] = true;
                }
            }
            if reach[word.len()] {
                return true;
            }
        }
        false
    }

    // Delovi su uvek kraći od cele reči, pa su do njenog reda u stablu.
    words.sort_by_key(String::len);
    // Veza 0 znači „nema“: koren, čvor 0, nikad nije nečije dete.
    let empty = Node {
        child: 0,
        sibling: 0,
        letter: 0,
        end: false,
    };
    let mut nodes = vec![empty];
    let (mut reach, mut answer) = (Vec::new(), Vec::new());
    for word in words {
        if joined(word.as_bytes(), &nodes, &mut reach) {
            // Spojena reč ne ide u stablo: umesto nje služe njeni delovi.
            answer.push(word);
            continue;
        }
        let mut node = 0;
        for &letter in word.as_bytes() {
            node = match find(&nodes, node, letter) {
                Some(next) => next,
                None => {
                    // Novo dete ide na početak spiska braće.
                    let (next, sibling) = (nodes.len(), nodes[node].child);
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
        // Prazna reč završava u korenu, a hod koren nikad ne pita za kraj.
        nodes[node].end = true;
    }
    answer
}
