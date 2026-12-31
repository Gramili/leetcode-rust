//! Aho-Corasick: stablo slova u kom svaki čvor zna gde da nastavi posle
//! promašaja. Vreme O(M + n + broj pogodaka), dodatna memorija O(M).

/// Čvor je početak neke reči. Koren je prazan početak, broj 0.
#[derive(Default)]
struct Node {
    next: Vec<(u8, usize)>, // slovo i čvor u koji vodi
    words: Vec<usize>,      // reči koje se ovde završavaju
    fail: usize,            // najduži kraj ovog čvora koji je i početak
    output: usize,          // najbliža cela reč niz veze fail, ili 0
}

pub fn find_all(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    let nodes = build(words);
    let mut found = Vec::new();
    let mut at = 0;
    // Tekst ide samo napred, bajt po bajt.
    for (i, byte) in text.bytes().enumerate() {
        at = step(&nodes, at, byte);
        // Cela reč može da bude i kraj ovog čvora, a ne samo on sam.
        let here = !nodes[at].words.is_empty();
        let mut hit = if here { at } else { nodes[at].output };
        while hit != 0 {
            for &w in &nodes[hit].words {
                found.push((i + 1 - words[w].len(), w));
            }
            hit = nodes[hit].output;
        }
    }
    found
}

/// Čvor posle još jednog slova: najduži početak neke reči koji je i kraj
/// svega što je pročitano.
fn step(nodes: &[Node], mut at: usize, byte: u8) -> usize {
    loop {
        let edge = nodes[at].next.iter().find(|edge| edge.0 == byte);
        if let Some(&(_, to)) = edge {
            return to;
        }
        if at == 0 {
            return 0; // ovim slovom ne počinje nijedna reč
        }
        // Slovo ostaje isto, a pročitani deo se skrati.
        at = nodes[at].fail;
    }
}

fn build(words: &[&str]) -> Vec<Node> {
    // Prvo obično stablo: jedan silazak po reči.
    let mut nodes = vec![Node::default()];
    let filled = words.iter().enumerate().filter(|(_, w)| !w.is_empty());
    for (w, word) in filled {
        let mut at = 0;
        for byte in word.bytes() {
            let edge = nodes[at].next.iter().find(|edge| edge.0 == byte);
            at = if let Some(&(_, to)) = edge {
                to
            } else {
                let new = nodes.len();
                nodes[at].next.push((byte, new));
                nodes.push(Node::default());
                new
            };
        }
        nodes[at].words.push(w);
    }

    // Zatim veze, po dubini: veza uvek vodi u plići čvor, a oni su do
    // tada već gotovi.
    let mut queue = vec![0];
    let mut done = 0;
    while done < queue.len() {
        let at = queue[done];
        done += 1;
        for k in 0..nodes[at].next.len() {
            let (byte, to) = nodes[at].next[k];
            // Deca korena ostaju na nuli; inače bi našla sama sebe.
            if at != 0 {
                let fail = step(&nodes, nodes[at].fail, byte);
                nodes[to].fail = fail;
                nodes[to].output = if nodes[fail].words.is_empty() {
                    nodes[fail].output
                } else {
                    fail
                };
            }
            queue.push(to);
        }
    }
    nodes
}
