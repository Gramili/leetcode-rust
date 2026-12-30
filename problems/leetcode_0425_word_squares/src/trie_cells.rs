//! Stablo slova, polje po polje: slovo mora da odgovara i redu i koloni.

pub fn word_squares(words: Vec<String>) -> Vec<Vec<String>> {
    #[derive(Clone, Default)]
    struct Node {
        /// Bit po slovu: kojim slovima neka reč odavde nastavlja.
        letters: u32,
        /// Redni broj deteta, a posle poslednjeg slova redni broj reči.
        next: [u32; 26],
    }

    struct Search<'a> {
        words: &'a [String],
        nodes: Vec<Node>,
        /// Za svaki red čvor njegovog početka; kod gotovog reda broj reči.
        at: Vec<usize>,
        squares: Vec<Vec<String>>,
    }

    /// Upiši polje (row, col); popunjava se samo od dijagonale nadesno.
    fn fill(s: &mut Search, row: usize, col: usize) {
        if row == s.at.len() {
            let square = s.at.iter().map(|&i| s.words[i].clone());
            s.squares.push(square.collect());
            return;
        }
        let last = col + 1 == s.at.len();
        // Iza kraja reda ide dijagonala sledećeg.
        let below = if last { row + 1 } else { row };
        let after = if last { below } else { col + 1 };
        // Isto slovo nastavlja red `row` i, preko dijagonale, red `col`.
        let (own, other) = (s.at[row], s.at[col]);
        let mut both = s.nodes[own].letters & s.nodes[other].letters;
        while both != 0 {
            let letter = both.trailing_zeros() as usize;
            both &= both - 1;
            s.at[row] = s.nodes[own].next[letter] as usize;
            s.at[col] = s.nodes[other].next[letter] as usize;
            fill(s, below, after);
        }
        s.at[row] = own;
        s.at[col] = other;
    }

    let size = words[0].len();
    let mut nodes = vec![Node::default()];
    for (i, word) in words.iter().enumerate() {
        let mut at = 0;
        for (depth, letter) in word.bytes().enumerate() {
            let slot = usize::from(letter - b'a');
            nodes[at].letters |= 1 << slot;
            if depth + 1 == size {
                nodes[at].next[slot] = i as u32;
            } else if nodes[at].next[slot] == 0 {
                nodes[at].next[slot] = nodes.len() as u32;
                nodes.push(Node::default());
            }
            at = nodes[at].next[slot] as usize;
        }
    }
    let mut search = Search {
        words: &words,
        nodes,
        at: vec![0; size],
        squares: Vec::new(),
    };
    fill(&mut search, 0, 0);
    search.squares
}
