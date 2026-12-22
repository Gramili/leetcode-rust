//! Gruba sila: uporedi reč sa svakim delom teksta iste dužine.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn str_str(haystack: String, needle: String) -> i32 {
    // Zadatak garantuje da needle nije prazan; windows(0) bi prekinuo rad.
    haystack
        .as_bytes()
        // Svi uzastopni delovi dužine kao needle. Ako je tekst kraći od
        // njega, nema nijednog, pa poseban uslov nije potreban.
        .windows(needle.len())
        // Poređenje staje na prvoj razlici, a traženje na prvom pogotku.
        .position(|window| window == needle.as_bytes())
        .map_or(-1, |start| start as i32)
}
