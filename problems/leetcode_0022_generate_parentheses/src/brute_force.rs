//! Gruba sila: napravi sve tekstove dužine 2n i zadrži ispravne.
//! Vreme O(n · 4ⁿ), dodatna memorija O(n).

pub fn generate_parenthesis(n: i32) -> Vec<String> {
    /// Broj otvorenih nikad ne sme da padne ispod nule, a na kraju je nula.
    fn is_valid(text: &str) -> bool {
        let mut depth = 0;
        for c in text.chars() {
            depth += if c == '(' { 1 } else { -1 };
            // Zatvorena je zagrada koja nikad nije otvorena.
            if depth < 0 {
                return false;
            }
        }
        depth == 0
    }

    let length = 2 * n;
    let mut found = Vec::new();

    // Svaki bit je jedno mesto: 0 je otvorena, a 1 zatvorena zagrada.
    for mask in 0..1_u32 << length {
        // Najviši bit je prvi znak, pa redni brojevi prate abecedu.
        let text: String = (0..length)
            .rev()
            .map(|bit| if mask >> bit & 1 == 0 { '(' } else { ')' })
            .collect();

        if is_valid(&text) {
            found.push(text);
        }
    }

    found
}
