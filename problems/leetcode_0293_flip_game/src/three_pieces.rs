//! Tri dela: sve pre para, dva minusa, sve posle para.
//! Vreme O(n²), dodatna memorija O(1) pored odgovora, za red dužine n.

pub fn generate_possible_next_moves(current_state: String) -> Vec<String> {
    let mut moves = Vec::new();
    // Prozori se preklapaju, pa "+++" daje dva para, a ne jedan.
    for (i, pair) in current_state.as_bytes().windows(2).enumerate() {
        if pair == b"++" {
            // Dužina je poznata unapred, pa se memorija traži jednom.
            let mut next = String::with_capacity(current_state.len());
            next.push_str(&current_state[..i]);
            next.push_str("--");
            next.push_str(&current_state[i + 2..]);
            moves.push(next);
        }
    }
    moves
}
