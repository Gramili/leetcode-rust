//! Nov tekst: sažet zapis se sastavi sa strane, pa prepiše u niz.
//! Vreme O(n), dodatna memorija O(n).

pub fn compress(chars: &mut Vec<char>) -> i32 {
    let mut text = String::new();
    // Svaki isečak je jedna cela grupa istih susednih znakova.
    for run in chars.chunk_by(|a, b| a == b) {
        text.push(run[0]);
        // Grupa od jednog znaka se piše bez broja.
        if run.len() > 1 {
            text.push_str(&run.len().to_string());
        }
    }
    // Zapis nikad nije duži od niza, pa za svaki znak ima mesta.
    let mut len = 0;
    for (slot, c) in chars.iter_mut().zip(text.chars()) {
        *slot = c;
        len += 1;
    }
    len
}
