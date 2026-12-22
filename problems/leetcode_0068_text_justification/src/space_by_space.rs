//! Razmaci se dele u krug, jedan po jedan, dok red ne dostigne širinu.
//! Vreme O(k · n), dodatna memorija O(k), bez rezultata.

pub fn full_justify(words: Vec<String>, max_width: i32) -> Vec<String> {
    let width = max_width as usize;
    let mut lines = Vec::new();
    let mut start = 0;

    while start < words.len() {
        // Dodaj reči dok staju. Svaka nova traži i jedan razmak ispred.
        let mut length = words[start].len();
        let mut end = start + 1;
        while end < words.len() && length + 1 + words[end].len() <= width {
            length += 1 + words[end].len();
            end += 1;
        }

        // Kopija reči ovog reda; razmaci se lepe na kraj svake.
        let mut line = words[start..end].to_vec();
        let gaps = line.len() - 1;

        if end == words.len() || gaps == 0 {
            // Poslednji red, ili jedna reč: uz levu ivicu, ostatak prazno.
            let mut text = line.join(" ");
            text.push_str(&" ".repeat(width - text.len()));
            lines.push(text);
        } else {
            // Koliko razmaka ukupno treba: sve što nije slovo.
            let letters = length - gaps;
            for k in 0..width - letters {
                // Ostatak pri deljenju vraća na prvu prazninu, pa leve
                // praznine dobiju višak pre desnih.
                line[k % gaps].push(' ');
            }
            lines.push(line.concat());
        }
        start = end;
    }
    lines
}
