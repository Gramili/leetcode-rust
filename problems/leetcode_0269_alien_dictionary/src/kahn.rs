//! Kanov algoritam nad slovima: pravila daju susedne reči, a na kraj
//! odgovora ide svako slovo koje više nijedno ne čeka.
//! Vreme O(n · L); memorija O(σ).

pub fn alien_order(words: Vec<String>) -> String {
    // Skup slova je 32-bitni broj: slovu 'a' pripada najniži bit.
    let mut letters = 0_u32;
    for word in &words {
        for byte in word.bytes() {
            letters |= 1 << (byte - b'a');
        }
    }
    // after[a] je skup slova koja idu posle a, a waiting[b] broj onih koja
    // b još čeka.
    let mut after = [0_u32; 26];
    let mut waiting = [0_u8; 26];
    // Dovoljne su susedne reči: ostala pravila slede iz njihovih.
    for pair in words.windows(2) {
        let mut both = pair[0].bytes().zip(pair[1].bytes());
        match both.find(|(a, b)| a != b) {
            Some((a, b)) => {
                let (a, b) = (usize::from(a - b'a'), usize::from(b - b'a'));
                // Isto pravilo sme da stigne više puta, a broji se jednom.
                let known = after[a] >> b & 1 == 1;
                after[a] |= 1 << b;
                waiting[b] += u8::from(!known);
            }
            // Duža reč ispred sopstvenog početka: nijedan red ne valja.
            None if pair[0].len() > pair[1].len() => return String::new(),
            None => {}
        }
    }

    // Odgovor je ujedno i red: od `head` udesno su neobrađena slova. Novo
    // slovo se uvek upiše, a `len` ga primi samo ako nikoga ne čeka. Mesto
    // više služi za upis posle kog se `len` ne pomera.
    let (mut order, mut head, mut len) = ([0_u8; 27], 0, 0);
    for (c, &before) in waiting.iter().enumerate() {
        order[len] = c as u8;
        len += usize::from(letters >> c & 1 == 1 && before == 0);
    }
    while head < len {
        let mut next = after[usize::from(order[head])];
        head += 1;
        while next != 0 {
            let b = next.trailing_zeros() as usize;
            // Skida najniži bit, dakle baš slovo b.
            next &= next - 1;
            waiting[b] -= 1;
            order[len] = b as u8;
            len += usize::from(waiting[b] == 0);
        }
    }
    if len < letters.count_ones() as usize {
        // Slova iz kruga nikad ne padnu na nulu.
        return String::new();
    }
    order[..len].iter().map(|&c| char::from(b'a' + c)).collect()
}
