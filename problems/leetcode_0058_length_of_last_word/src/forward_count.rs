//! Jedan prolaz sleva: broj slova reči koja se upravo čita.
//! Vreme O(n), dodatna memorija O(1).

pub fn length_of_last_word(s: String) -> i32 {
    // current je dužina reči u kojoj smo, a length poslednje viđene.
    let (mut current, mut length) = (0, 0);

    for letter in s.bytes() {
        if letter == b' ' {
            // Reč je gotova, ali njena dužina ostaje u length: možda
            // posle razmaka više nema reči.
            current = 0;
        } else {
            current += 1;
            length = current;
        }
    }
    length
}
