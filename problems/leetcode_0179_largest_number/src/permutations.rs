//! Isprobaj svaki redosled i zadrži najveći zapis.

/// Svi zapisi imaju istu dužinu, pa je veći tekst ujedno i veći broj.
pub fn largest_number(nums: Vec<i32>) -> String {
    // za mesto `at` redom probaj svaki broj koji još nije raspoređen
    fn arrange(words: &mut Vec<String>, at: usize, best: &mut String) {
        if at == words.len() {
            let joined = words.concat();
            if joined > *best {
                *best = joined;
            }
            return;
        }
        for pick in at..words.len() {
            words.swap(at, pick);
            arrange(words, at + 1, best);
            // vrati na staro, da sledeći izbor krene od istog rasporeda
            words.swap(pick, at);
        }
    }

    let mut words: Vec<String> = nums.iter().map(i32::to_string).collect();
    let mut best = String::new();
    arrange(&mut words, 0, &mut best);
    // same nule: broj nula se piše jednom cifrom
    if best.starts_with('0') {
        return "0".to_string();
    }
    best
}
