//! Obrnut završni red: obilazak u dubinu zapisuje slovo tek kad su zapisana
//! sva koja idu posle njega. Zapis se na kraju okrene.
//! Vreme O(n · L); memorija O(σ).

pub fn alien_order(words: Vec<String>) -> String {
    struct Walk {
        after: [u32; 26],
        on_path: u32,
        done: u32,
        order: Vec<u8>,
    }
    impl Walk {
        // Vraća false čim naiđe na krug. Dubina je najviše 26 poziva.
        fn finish(&mut self, c: usize) -> bool {
            self.on_path |= 1 << c;
            loop {
                // Slova iza c koja još nisu zapisana.
                let next = self.after[c] & !self.done;
                if next & self.on_path != 0 {
                    // Strelica vodi nazad na sopstveni put.
                    return false;
                }
                if next == 0 {
                    break;
                }
                if !self.finish(next.trailing_zeros() as usize) {
                    return false;
                }
            }
            self.on_path ^= 1 << c;
            self.done |= 1 << c;
            self.order.push(b'a' + c as u8);
            true
        }
    }

    // Skup slova je 32-bitni broj: slovu 'a' pripada najniži bit.
    let mut letters = 0_u32;
    for word in &words {
        for byte in word.bytes() {
            letters |= 1 << (byte - b'a');
        }
    }
    let mut after = [0_u32; 26];
    // Dovoljne su susedne reči: ostala pravila slede iz njihovih.
    for pair in words.windows(2) {
        let mut both = pair[0].bytes().zip(pair[1].bytes());
        match both.find(|(a, b)| a != b) {
            Some((a, b)) => after[usize::from(a - b'a')] |= 1 << (b - b'a'),
            // Duža reč ispred sopstvenog početka: nijedan red ne valja.
            None if pair[0].len() > pair[1].len() => return String::new(),
            None => {}
        }
    }

    let mut walk = Walk {
        after,
        on_path: 0,
        done: 0,
        order: Vec::with_capacity(26),
    };
    for c in 0..26 {
        let new = (letters & !walk.done) >> c & 1 == 1;
        if new && !walk.finish(c) {
            return String::new();
        }
    }
    // Prvo zapisano slovo je ono iza kog nema nikoga, dakle poslednje.
    walk.order.into_iter().rev().map(char::from).collect()
}
