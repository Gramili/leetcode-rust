//! Vraćanje unazad: odigraj potez, pitaj da li protivnik gubi, vrati potez.

/// Igra se proba do kraja, bez pamćenja onoga što je već viđeno.
pub fn can_win(current_state: String) -> bool {
    fn wins(cells: &mut [u8]) -> bool {
        for i in 1..cells.len() {
            if cells[i - 1..=i] == *b"++" {
                cells[i - 1..=i].fill(b'-');
                let opponent = wins(cells);
                // potez se vraća uvek, i kad je dobar
                cells[i - 1..=i].fill(b'+');
                if !opponent {
                    return true;
                }
            }
        }
        // nijedan potez ne obara protivnika, ili poteza uopšte nema
        false
    }
    wins(&mut current_state.into_bytes())
}
