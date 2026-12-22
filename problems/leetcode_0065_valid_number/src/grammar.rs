//! Definicija prepisana u kod: preseci na e, pa proveri svaki deo za sebe.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_number(s: String) -> bool {
    // Najviše jedan znak sa početka. Ako ga nema, ostaje ceo tekst.
    fn unsigned(text: &str) -> &str {
        text.strip_prefix(['+', '-']).unwrap_or(text)
    }

    // Prazan tekst ovde prolazi, pa na to mora da pazi onaj ko poziva.
    fn only_digits(text: &str) -> bool {
        text.bytes().all(|byte| byte.is_ascii_digit())
    }

    // Ceo broj: znak po želji, pa bar jedna cifra.
    fn integer(text: &str) -> bool {
        let digits = unsigned(text);
        !digits.is_empty() && only_digits(digits)
    }

    // Broj ispred e: ceo ili decimalan. Bez tačke je drugi deo prazan.
    fn decimal(text: &str) -> bool {
        let digits = unsigned(text);
        let (whole, fraction) = digits.split_once('.').unwrap_or((digits, ""));

        // Jedna strana tačke sme da bude prazna, ali ne obe.
        let any = !whole.is_empty() || !fraction.is_empty();
        any && only_digits(whole) && only_digits(fraction)
    }

    // Sve iza prvog e je izložilac, i on mora da bude ceo broj.
    // Drugo e bi ostalo u izložiocu i tamo palo kao znak koji nije cifra.
    match s.split_once(['e', 'E']) {
        Some((base, power)) => decimal(base) && integer(power),
        None => decimal(&s),
    }
}
