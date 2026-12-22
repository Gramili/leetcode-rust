//! Gruba sila: na svakom mestu probaj jednu cifru, pa dve.
//! Vreme O(1,6ⁿ), memorija O(n) za otvorene pozive.

pub fn num_decodings(s: String) -> i32 {
    /// Na koliko načina se čita ostatak teksta.
    fn ways(rest: &[u8]) -> i32 {
        match rest {
            // Sve je pročitano: to je jedan završen način, a ne nula.
            [] => 1,
            // Nijedno slovo ne počinje nulom, pa je ovo ćorsokak.
            [b'0', ..] => 0,
            // Poslednja cifra nema sa kim da se upari.
            [_] => 1,
            [a, b, two @ ..] => {
                // Jedna cifra je slovo, od 1 do 9.
                let single = ways(&rest[1..]);
                // Dve cifre su slovo samo ako je broj najviše 26. Nula
                // na početku je već otpala, pa je broj bar 10.
                let pair = (a - b'0') * 10 + (b - b'0');
                if pair > 26 {
                    return single;
                }
                // Međuzbir sme da se prelije: vidi "dve promenljive".
                single.wrapping_add(ways(two))
            }
        }
    }

    ways(s.as_bytes())
}
