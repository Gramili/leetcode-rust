//! Čitaj od kraja: preskoči razmake, pa broj slova do sledećeg razmaka.
//! Vreme O(n), dodatna memorija O(1).

pub fn length_of_last_word(s: String) -> i32 {
    let length = s
        .bytes()
        .rev()
        // Razmaci iza poslednje reči.
        .skip_while(|&letter| letter == b' ')
        // Sama reč. Prvi razmak prekida čitanje, pa se sve levo od
        // njega i ne pogleda.
        .take_while(|&letter| letter != b' ')
        .count();

    length as i32
}
