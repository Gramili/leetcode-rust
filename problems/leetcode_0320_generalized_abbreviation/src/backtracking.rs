//! Vraćanje unazad: svako slovo se ili sakrije ili ostane.

/// Skrivena slova se samo broje; broj se upiše tek pred slovo koje ostaje.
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

    /// Prođi sve izbore za slova iz `rest`, uz već upisan `text`.
    fn extend(
        rest: &str,
        // Koliko je poslednjih slova sakriveno, a broj nije upisan.
        hidden: u8,
        text: &mut String,
        found: &mut Vec<String>,
    ) {
        let before = text.len();
        let mut letters = rest.chars();
        let Some(letter) = letters.next() else {
            // kraj reči: upiši zaostali broj i sačuvaj kopiju
            close(text, hidden);
            found.push(text.clone());
            text.truncate(before);
            return;
        };

        // sakriveno: tekst se ne menja, samo je broj veći
        extend(letters.as_str(), hidden + 1, text, found);

        // ostaje: prvo broj koji čeka, pa slovo
        close(text, hidden);
        text.push(letter);
        extend(letters.as_str(), 0, text, found);
        // skini sve što je ovaj poziv dodao
        text.truncate(before);
    }

    let mut found = Vec::with_capacity(1 << word.len());
    let mut text = String::with_capacity(word.len());
    extend(&word, 0, &mut text, &mut found);
    found
}
