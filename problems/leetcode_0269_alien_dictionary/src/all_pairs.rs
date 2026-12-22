//! Svaki par reči: iz svake dve reči izvuci pravilo, pa ređaj slova tako
//! što se svaki put uzme prvo koje nikoga ne čeka.
//! Vreme O(n² · L); memorija O(σ).

pub fn alien_order(words: Vec<String>) -> String {
    // Skup slova je 32-bitni broj: slovu 'a' pripada najniži bit.
    let mut letters = 0_u32;
    for word in &words {
        for byte in word.bytes() {
            letters |= 1 << (byte - b'a');
        }
    }
    // before[c] je skup slova koja moraju da dođu pre slova c.
    let mut before = [0_u32; 26];
    for (i, later) in words.iter().enumerate() {
        for earlier in &words[..i] {
            let mut both = earlier.bytes().zip(later.bytes());
            match both.find(|(a, b)| a != b) {
                // Red reči određuje samo prvo mesto na kom se razlikuju.
                Some((a, b)) => {
                    before[usize::from(b - b'a')] |= 1 << (a - b'a');
                }
                // Kraća reč, koja je početak duže, mora da bude ispred.
                None if earlier.len() > later.len() => return String::new(),
                None => {}
            }
        }
    }

    let mut order = String::new();
    let mut waiting = letters;
    while waiting != 0 {
        // Slobodno je slovo koje ne čeka nijedno od preostalih.
        let mut rest = (0..26_u8).filter(|c| waiting >> c & 1 == 1);
        let free = rest.find(|&c| before[usize::from(c)] & waiting == 0);
        let Some(c) = free else {
            // Preostala slova čekaju jedno drugo u krug.
            return String::new();
        };
        waiting ^= 1 << c;
        order.push(char::from(b'a' + c));
    }
    order
}
