//! Briši susedne parove dok ih ima; ispravan tekst na kraju nestane.
//! Vreme O(n²), dodatna memorija O(n).

pub fn is_valid(s: String) -> bool {
    let mut text = s;
    loop {
        // Svaka replace pravi nov tekst, bez jedne vrste susednih parova.
        let shorter = text.replace("()", "").replace("[]", "");
        let shorter = shorter.replace("{}", "");

        // Ništa nije obrisano: ostalo je prazno ili neispravno.
        if shorter.len() == text.len() {
            return text.is_empty();
        }

        // Brisanje je možda spojilo nove parove, pa sve ispočetka.
        text = shorter;
    }
}
