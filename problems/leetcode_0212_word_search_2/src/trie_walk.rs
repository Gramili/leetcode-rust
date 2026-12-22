//! Put po tabli i put kroz stablo slova idu zajedno: korak na susedno polje
//! je korak u jedno dete. Stablo se ne menja.

pub fn find_words(board: Vec<Vec<char>>, words: Vec<String>) -> Vec<String> {
    /// Ivica table i polje na putu. Dete sa tim brojem niko nema.
    const BLOCKED: u8 = 26;

    struct Node {
        /// Redni broj deteta; nula znači da ga nema. Mesto 26 je uvek nula.
        children: [u32; 27],
        /// Redni broj reči koja se ovde završava, uvećan za jedan.
        word: u32,
    }

    struct Search {
        nodes: Vec<Node>,
        /// Tabla red za redom, sa okvirom od zabranjenih polja.
        cells: Vec<u8>,
        width: usize,
        found: Vec<usize>,
    }

    fn visit(s: &mut Search, cell: usize, parent: usize) {
        let letter = s.cells[cell];
        let at = s.nodes[parent].children[usize::from(letter)] as usize;
        // Jedna provera za sve: ivica, polje na putu i slovo bez reči.
        if at == 0 {
            return;
        }
        let word = std::mem::take(&mut s.nodes[at].word);
        if word > 0 {
            s.found.push(word as usize - 1);
        }
        s.cells[cell] = BLOCKED;
        for next in [cell + 1, cell + s.width, cell - 1, cell - s.width] {
            visit(s, next, at);
        }
        s.cells[cell] = letter;
    }

    let new_node = || Node {
        children: [0; 27],
        word: 0,
    };
    let mut nodes = vec![new_node()];
    for (i, word) in words.iter().enumerate() {
        let mut at = 0;
        for letter in word.bytes() {
            let slot = usize::from(letter - b'a');
            if nodes[at].children[slot] == 0 {
                nodes[at].children[slot] = nodes.len() as u32;
                nodes.push(new_node());
            }
            at = nodes[at].children[slot] as usize;
        }
        nodes[at].word = i as u32 + 1;
    }

    // Okvir: po jedan red iznad i ispod, i po jedno polje sa strane.
    let width = board[0].len() + 2;
    let mut cells = vec![BLOCKED; width * (board.len() + 2)];
    for (row, inner) in board.iter().zip(cells[width..].chunks_mut(width)) {
        for (&letter, cell) in row.iter().zip(&mut inner[1..]) {
            *cell = letter as u8 - b'a';
        }
    }

    let mut search = Search {
        nodes,
        cells,
        width,
        found: Vec::new(),
    };
    for cell in width..search.cells.len() - width {
        visit(&mut search, cell, 0);
    }
    let found = search.found.into_iter();
    found.map(|i| words[i].clone()).collect()
}
