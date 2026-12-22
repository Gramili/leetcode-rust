//! Rekurzija po pravilu: zagrada, ispravan sadržaj, pa njen par.
//! Vreme O(n), dodatna memorija O(n) za stack poziva.

pub fn is_valid(s: String) -> bool {
    /// Čita sa početka sve cele grupe, na primer `()[{}]`, i vraća deo iza
    /// njih. None znači da neka grupa nije ispravno zatvorena.
    fn skip_groups(mut rest: &[u8]) -> Option<&[u8]> {
        while let Some((open, inside)) = rest.split_first() {
            let close = match open {
                b'(' => b')',
                b'[' => b']',
                b'{' => b'}',
                // Nije otvorena: to je kraj grupe u kojoj smo.
                _ => break,
            };

            // Sadržaj je opet niz celih grupa, pa ga čita ista funkcija.
            let after = skip_groups(inside)?;
            // Odmah iza sadržaja mora da stoji baš naš par.
            rest = after.strip_prefix(&[close])?;
        }
        Some(rest)
    }

    // Ispravno je samo ako iza celih grupa ne ostane ništa.
    skip_groups(s.as_bytes()).is_some_and(|rest| rest.is_empty())
}
