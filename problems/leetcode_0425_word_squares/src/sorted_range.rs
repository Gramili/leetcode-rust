//! Vraćanje unazad: u uređenom spisku reči sa istim početkom stoje zajedno.

pub fn word_squares(mut words: Vec<String>) -> Vec<Vec<String>> {
    type Square = Vec<String>;

    fn fill(words: &[String], rows: &mut Vec<usize>, all: &mut Vec<Square>) {
        let row = rows.len();
        if row == words[0].len() {
            all.push(rows.iter().map(|&i| words[i].clone()).collect());
            return;
        }
        let column = rows.iter().map(|&i| words[i].as_bytes()[row]);
        let start: Vec<u8> = column.collect();
        let start_of = |word: &String| word.as_bytes()[..row].cmp(&start);
        // Prva reč čiji početak nije manji, pa prva čiji je veći.
        let from = words.partition_point(|word| start_of(word).is_lt());
        let to = words.partition_point(|word| start_of(word).is_le());
        for i in from..to {
            rows.push(i);
            fill(words, rows, all);
            rows.pop();
        }
    }

    words.sort_unstable();
    let mut all = Vec::new();
    fill(&words, &mut Vec::new(), &mut all);
    all
}
