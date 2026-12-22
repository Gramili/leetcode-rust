//! Rekurzija: obradi početak obrasca, ostatak prepusti istoj funkciji.
//! Vreme najviše O(2^(m + n)), dodatna memorija O(m + n) za stek.

pub fn is_match(s: String, p: String) -> bool {
    /// Da li obrazac `p` opisuje ceo tekst `s`?
    fn matches(s: &[u8], p: &[u8]) -> bool {
        match p {
            // Obrazac je potrošen: uspeh je samo ako je potrošen i tekst.
            [] => s.is_empty(),

            // Znak iza kog stoji zvezdica. Ta dva čine celinu: nula ili
            // više ponavljanja znaka x.
            [x, b'*', rest @ ..] => {
                // Nula ponavljanja: preskoči x i zvezdicu.
                matches(s, rest)
                    // Bar jedno: potroši slovo teksta, a obrazac ostavi
                    // ceo, jer x* sme da uzme još.
                    || (fits(s, *x) && matches(&s[1..], p))
            }

            // Običan znak ili tačka: mora da potroši tačno jedno slovo.
            [x, rest @ ..] => fits(s, *x) && matches(&s[1..], rest),
        }
    }

    /// Da li prvo slovo teksta postoji i odgovara znaku x? Tačka odgovara
    /// svakom slovu, ali ne i praznom tekstu.
    fn fits(s: &[u8], x: u8) -> bool {
        s.first().is_some_and(|&c| x == c || x == b'.')
    }

    matches(s.as_bytes(), p.as_bytes())
}
