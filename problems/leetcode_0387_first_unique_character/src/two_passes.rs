//! Dva prolaza: prvi prebroji slova, drugi traži prvo sa brojem 1.

/// Vraća prvo mesto čiji je brojač na kraju tačno 1.
pub fn first_uniq_char(s: String) -> i32 {
    let mut count = [0_u32; 26];
    for letter in s.bytes() {
        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25
        count[usize::from(letter - b'a')] += 1;
    }
    // opet sleva, jer tabela ne zna gde je koje slovo stajalo
    for (i, letter) in s.bytes().enumerate() {
        if count[usize::from(letter - b'a')] == 1 {
            return i as i32;
        }
    }
    -1
}
