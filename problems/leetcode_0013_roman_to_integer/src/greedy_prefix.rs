//! Skidanje sa početka: postupak iz zadatka 12, pušten unazad.
//! Vreme O(n), dodatna memorija O(1).

pub fn roman_to_int(s: String) -> i32 {
    // Ista tabela kao kod pisanja rimskih brojeva, od najveće vrednosti.
    const SYMBOLS: [(&str, i32); 13] = [
        ("M", 1000),
        ("CM", 900),
        ("D", 500),
        ("CD", 400),
        ("C", 100),
        ("XC", 90),
        ("L", 50),
        ("XL", 40),
        ("X", 10),
        ("IX", 9),
        ("V", 5),
        ("IV", 4),
        ("I", 1),
    ];

    // Pogled na ono što još nije pročitano. Tekst se ne menja.
    let mut rest = s.as_str();
    let mut total = 0;

    for (symbol, value) in SYMBOLS {
        // Skini zapis sa početka dokle god je tu. Ispravan broj ide od
        // većih ka manjim, pa se na ranije vrednosti ne treba vraćati.
        while let Some(shorter) = rest.strip_prefix(symbol) {
            total += value;
            rest = shorter;
        }
    }

    total
}
