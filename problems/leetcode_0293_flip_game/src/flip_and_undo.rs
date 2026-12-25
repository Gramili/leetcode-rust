//! Okreni, prepiši, vrati: jedan radni red kroz sve poteze.
//! Vreme O(n²), dodatna memorija O(1) pored odgovora, za red dužine n.

pub fn generate_possible_next_moves(current_state: String) -> Vec<String> {
    let mut row = current_state;
    let mut moves = Vec::new();
    for right in 1..row.len() {
        let pair = right - 1..right + 1;
        if row[pair.clone()] == *"++" {
            // Potez se odigra na samom redu, pa se red prepiše u odgovor.
            row.replace_range(pair.clone(), "--");
            moves.push(row.clone());
            // Sledeći potez kreće od početnog reda, a ne od ovog.
            row.replace_range(pair, "++");
        }
    }
    moves
}
