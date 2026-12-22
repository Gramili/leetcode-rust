//! Vraćanje unazad: odseci palindrom sa početka ostatka, pa isto uradi sa
//! onim što ostane. Svaki deo se proverava kad se do njega dođe.
//! Vreme O(n · 2ⁿ), dodatna memorija O(n) pored rezultata.
//! Ovo je izabrano rešenje.

pub fn partition(s: String) -> Vec<Vec<String>> {
    fn is_palindrome(part: &[u8]) -> bool {
        part.iter().eq(part.iter().rev())
    }

    // Deli tekst od mesta `start`.
    fn split<'a>(
        s: &'a str,
        start: usize,
        // Odsečeni delovi kao pozajmljeni isečci: odsecanje ne kopira.
        path: &mut Vec<&'a str>,
        out: &mut Vec<Vec<String>>,
    ) {
        if start == s.len() {
            // Ceo tekst je podeljen: tek sada se delovi kopiraju.
            out.push(path.iter().map(|part| part.to_string()).collect());
            return;
        }
        for end in start + 1..=s.len() {
            if is_palindrome(&s.as_bytes()[start..end]) {
                path.push(&s[start..end]);
                split(s, end, path, out);
                // Vrati se korak nazad i probaj duži deo.
                path.pop();
            }
        }
    }

    let mut out = Vec::new();
    split(&s, 0, &mut Vec::with_capacity(s.len()), &mut out);
    out
}
