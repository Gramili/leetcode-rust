//! Rekurzija: zvezdica redom proba da uzme nula znakova, jedan, dva...
//! Vreme O(2^(m + n)) u najgorem slučaju, dodatna memorija O(m + n).

pub fn is_match(s: String, p: String) -> bool {
    /// Da li obrazac p opisuje ceo tekst s?
    fn matches(s: &[u8], p: &[u8]) -> bool {
        match (s, p) {
            // Potrošen obrazac opisuje samo potrošen tekst.
            (_, []) => s.is_empty(),
            // Prvo pokušaj bez ijednog znaka. Ako ne uspe, uzmi jedan,
            // a zvezdica ostaje i možda uzme još.
            (_, [b'*', rest @ ..]) => {
                let nothing = matches(s, rest);
                nothing || (!s.is_empty() && matches(&s[1..], p))
            }
            // Običan znak i upitnik troše tačno jedno slovo.
            ([c, after @ ..], [x, rest @ ..]) => {
                let fits = *x == b'?' || x == c;
                fits && matches(after, rest)
            }
            // Obrazac traži slovo, a teksta nema.
            ([], _) => false,
        }
    }

    matches(s.as_bytes(), p.as_bytes())
}
