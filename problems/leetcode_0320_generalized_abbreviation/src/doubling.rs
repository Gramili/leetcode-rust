//! Udvostručavanje: svako slovo od jedne započete skraćenice pravi dve.

/// Uz tekst ide broj skrivenih slova koji još nije upisan.
pub fn generate_abbreviations(word: String) -> Vec<String> {
    /// Upiši broj skrivenih slova; najviše ih je 15, pa su dve cifre dosta.
    fn close(text: &mut String, hidden: u8) {
        if hidden >= 10 {
            text.push(char::from(b'0' + hidden / 10));
        }
        if hidden > 0 {
            text.push(char::from(b'0' + hidden % 10));
        }
    }

    let n = word.len();
    let mut started: Vec<(String, u8)> = Vec::with_capacity(1 << n);
    started.push((String::with_capacity(n), 0));
    for letter in word.chars() {
        // samo one koje su postojale pre ovog slova
        for i in 0..started.len() {
            let (text, hidden) = &mut started[i];
            // kopija zadržava slovo
            let mut kept = String::with_capacity(n);
            kept.push_str(text);
            close(&mut kept, *hidden);
            kept.push(letter);
            // a original ga sakriva
            *hidden += 1;
            started.push((kept, 0));
        }
    }

    // reč je pročitana: brojevi koji još čekaju idu na kraj
    let finish = |(mut text, hidden)| {
        close(&mut text, hidden);
        text
    };
    started.into_iter().map(finish).collect()
}
