//! Bitmaske: bit po slovu, a uzastopne jedinice postaju jedan broj.

/// Maska od 0 do 2ⁿ - 1 kaže koja su slova sakrivena.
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

    let mut found = Vec::with_capacity(1 << word.len());
    for mask in 0_u32..1 << word.len() {
        // skraćenica nikad nije duža od reči
        let mut text = String::with_capacity(word.len());
        let mut hidden = 0;
        for (i, letter) in word.chars().enumerate() {
            if mask >> i & 1 == 1 {
                hidden += 1;
            } else {
                // grupa jedinica se ovde završava
                close(&mut text, hidden);
                hidden = 0;
                text.push(letter);
            }
        }
        // grupa na samom kraju nema slovo iza sebe
        close(&mut text, hidden);
        found.push(text);
    }
    found
}
