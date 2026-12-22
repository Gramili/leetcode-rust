//! Vraćanje unazad: dodaj samo zagradu koja sme, reši ostatak, povuci je.
//! Vreme O(n · Cₙ), dodatna memorija O(n).

pub fn generate_parenthesis(n: i32) -> Vec<String> {
    /// Dopunjava text na sve ispravne načine. open i close kažu koliko je
    /// otvorenih i zatvorenih zagrada ostalo da se napiše.
    fn extend(
        open: i32,
        close: i32,
        text: &mut String,
        found: &mut Vec<String>, // gotovi zapisi
    ) {
        // Sve je napisano. Tekst se dalje menja, pa u rezultat ide kopija.
        if close == 0 {
            found.push(text.clone());
            return;
        }

        // Otvorena sme uvek, dok ih ima.
        if open > 0 {
            text.push('(');
            extend(open - 1, close, text, found);
            text.pop(); // skloni otvorenu
        }

        // Zatvorena sme samo ako neka već otvorena čeka svoj par. Tada je
        // zatvorenih ostalo više nego otvorenih.
        if close > open {
            text.push(')');
            extend(open, close - 1, text, found);
            text.pop(); // skloni zatvorenu
        }
    }

    let mut found = Vec::new();
    extend(n, n, &mut String::with_capacity(2 * n as usize), &mut found);
    found
}
