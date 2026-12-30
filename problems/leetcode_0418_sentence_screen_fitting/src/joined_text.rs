//! Spojen tekst: skok za širinu reda, pa nazad do razmaka.

/// Koliko puta cela rečenica stane na ekran.
pub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {
    let cols = cols as usize;
    // takva reč ne staje ni u prazan red, pa se rečenica nikad ne završi
    if sentence.iter().any(|w| w.len() > cols) {
        return 0;
    }
    // razmak i na kraju: tekst se nastavlja na sopstveni početak
    let text = sentence.join(" ") + " ";
    let text = text.as_bytes();
    // redni broj znaka kojim počinje red, u beskonačno ponovljenom tekstu
    let mut at = 0;
    for _ in 0..rows {
        // prvi znak koji više ne staje u red
        at += cols;
        // ako je usred reči, ta reč cela prelazi u sledeći red
        while text[at % text.len()] != b' ' {
            at -= 1;
        }
        // razmak na prelomu ne ide ni u jedan red
        at += 1;
    }
    (at / text.len()) as i32
}
