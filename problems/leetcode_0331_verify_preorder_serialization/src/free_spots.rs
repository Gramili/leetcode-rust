//! Broj slobodnih mesta: broj ga poveća za jedan, taraba smanji za jedan.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_valid_serialization(preorder: String) -> bool {
    // Pre prvog dela postoji jedno mesto, ono za koren.
    let mut free = 1;
    // Dovoljan je prvi znak svakog dela, pa se tekst ne seče.
    let mut starts = true;
    for &byte in preorder.as_bytes() {
        if starts {
            // Stablo je već celo, a ovaj deo nema gde da stane.
            if free == 0 {
                return false;
            }
            if byte == b'#' {
                // Prazno zauzme mesto i ne donosi nova.
                free -= 1;
            } else {
                // Čvor zauzme jedno, a donese dva za svoju decu.
                free += 1;
            }
        }
        // Nov deo počinje samo odmah iza zareza.
        starts = byte == b',';
    }
    // Nijedno obećano mesto nije ostalo nepopunjeno.
    free == 0
}
