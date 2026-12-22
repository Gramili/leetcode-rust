//! Gruba sila: svako slovo duže reči uzmi ili preskoči, i prebroj uspehe.
//! Vreme O(2ⁿ), memorija O(n) za otvorene pozive.

pub fn num_distinct(s: String, t: String) -> i32 {
    /// Na koliko načina se `wanted` dobija brisanjem slova iz `text`.
    fn count(text: &[u8], wanted: &[u8]) -> i32 {
        // Sve je sastavljeno. Ostatak duže reči se prosto obriše, a to je
        // tačno jedan način.
        let Some((need, later)) = wanted.split_first() else {
            return 1;
        };
        // Slova je ponestalo, a nešto još nedostaje: nijedan način.
        let Some((letter, rest)) = text.split_first() else {
            return 0;
        };
        // Slovo se uzima, ali samo ako je baš ono na redu.
        let taken = if letter == need {
            count(rest, later)
        } else {
            0
        };
        // Slovo se preskače. To je uvek dozvoljeno, i kad se poklapa.
        let skipped = count(rest, wanted);
        // Ta dva izbora nemaju nijedan zajednički način, pa se sabiraju.
        taken + skipped
    }

    count(s.as_bytes(), t.as_bytes())
}
