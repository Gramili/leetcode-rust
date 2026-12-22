//! Jedan obilazak table za sve reči. Put se produžava samo dok je tekst na
//! njemu početak neke reči, a to kaže mapa svih početaka.

use std::collections::HashMap;

pub fn find_words(mut board: Vec<Vec<char>>, words: Vec<String>) -> Vec<String> {
    struct Search {
        /// Svaki početak svake reči; true ako je to cela, još nenađena reč.
        starts: HashMap<String, bool>,
        /// Slova na trenutnom putu.
        text: String,
        found: Vec<String>,
    }

    fn visit(s: &mut Search, board: &mut [Vec<char>], r: usize, c: usize) {
        let Some(&letter) = board.get(r).and_then(|row| row.get(c)) else {
            return;
        };
        s.text.push(letter);
        // Nijedna reč ne počinje ovako (ili je polje već na putu): nazad.
        if let Some(wanted) = s.starts.get_mut(&s.text) {
            if *wanted {
                // Gasi se, da ista reč ne bi bila prijavljena i sa drugog puta.
                *wanted = false;
                s.found.push(s.text.clone());
            }
            // Ne staje se: ova reč može da bude početak neke duže.
            board[r][c] = '.';
            visit(s, board, r, c + 1);
            visit(s, board, r + 1, c);
            visit(s, board, r, c.wrapping_sub(1));
            visit(s, board, r.wrapping_sub(1), c);
            board[r][c] = letter;
        }
        s.text.pop();
    }

    let mut starts = HashMap::new();
    for word in words {
        for end in 1..word.len() {
            if !starts.contains_key(&word[..end]) {
                starts.insert(word[..end].to_string(), false);
            }
        }
        starts.insert(word, true);
    }

    let mut search = Search {
        starts,
        text: String::new(),
        found: Vec::new(),
    };
    for r in 0..board.len() {
        for c in 0..board[0].len() {
            visit(&mut search, &mut board, r, c);
        }
    }
    search.found
}
