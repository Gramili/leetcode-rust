//! Znak po znak: za svaki potez ceo red se prepiše ispočetka.
//! Vreme O(n²), dodatna memorija O(1) pored odgovora, za red dužine n.

pub fn generate_possible_next_moves(current_state: String) -> Vec<String> {
    let signs = current_state.as_bytes();
    let mut moves = Vec::new();
    for right in 1..signs.len() {
        let left = right - 1;
        if signs[left] == b'+' && signs[right] == b'+' {
            // Svaki znak se pita da li je baš on jedan od dva okrenuta.
            let turned = |k| k == left || k == right;
            let row = current_state.chars().enumerate();
            let next = row.map(|(k, sign)| if turned(k) { '-' } else { sign });
            moves.push(next.collect());
        }
    }
    moves
}
