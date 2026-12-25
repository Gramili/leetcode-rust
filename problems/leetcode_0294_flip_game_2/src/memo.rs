//! Memoizacija: isto stanje se rešava jednom, a tekst je jedan broj od 64 bita.

use std::collections::HashMap;

/// Plus je jedinica u broju; stanje je zato jeftin ključ za mapu.
pub fn can_win(current_state: String) -> bool {
    fn wins(pluses: u64, known: &mut HashMap<u64, bool>) -> bool {
        if let Some(&answer) = known.get(&pluses) {
            return answer;
        }
        // bit ostaje samo tamo gde je i susedni bit jedinica
        let mut moves = pluses & (pluses >> 1);
        let mut answer = false;
        while moves != 0 && !answer {
            let i = moves.trailing_zeros();
            // dva susedna plusa postaju minusi
            answer = !wins(pluses & !(0b11 << i), known);
            moves &= moves - 1;
        }
        known.insert(pluses, answer);
        answer
    }
    let cells = current_state.bytes().rev();
    let pluses = cells.fold(0, |bits, c| bits << 1 | u64::from(c == b'+'));
    wins(pluses, &mut HashMap::new())
}
