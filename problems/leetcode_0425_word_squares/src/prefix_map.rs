//! Vraćanje unazad: heš tabela za svaki početak daje spisak reči.

use std::collections::HashMap;

pub fn word_squares(words: Vec<String>) -> Vec<Vec<String>> {
    type Square = Vec<String>;

    /// Početak, pa redni brojevi svih reči koje tako počinju.
    type Starts<'a> = HashMap<&'a [u8], Vec<usize>>;

    fn fill(
        words: &[String],
        starts: &Starts,
        // Redni brojevi reči u već popunjenim redovima.
        rows: &mut Vec<usize>,
        all: &mut Vec<Square>,
    ) {
        let row = rows.len();
        if row == words[0].len() {
            all.push(rows.iter().map(|&i| words[i].clone()).collect());
            return;
        }
        // Kolona `row` u već popunjenim redovima je početak sledeće reči.
        let column = rows.iter().map(|&i| words[i].as_bytes()[row]);
        let start: Vec<u8> = column.collect();
        let Some(matching) = starts.get(start.as_slice()) else {
            return;
        };
        for &i in matching {
            rows.push(i);
            fill(words, starts, rows, all);
            rows.pop();
        }
    }

    let mut starts = Starts::new();
    for (i, word) in words.iter().enumerate() {
        // I prazan početak: prvi red sme da bude bilo koja reč.
        for end in 0..word.len() {
            starts.entry(&word.as_bytes()[..end]).or_default().push(i);
        }
    }
    let mut all = Vec::new();
    fill(&words, &starts, &mut Vec::new(), &mut all);
    all
}
