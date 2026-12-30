//! Podeli tekst na mestima razdvajača, pa proveri broj delova i svaki deo.
//! Vreme O(n), dodatna memorija O(1).

pub fn valid_ip_address(query_ip: String) -> String {
    // Deo IPv4 adrese: 0 do 255, bez suvišne nule na početku.
    let decimal = |part: &str| {
        // Dužina ide prva: posle nje broj ima najviše tri cifre, pa
        // čitanje ne može da se prelije.
        (1..=3).contains(&part.len())
            && part.bytes().all(|b| b.is_ascii_digit())
            && (part.len() == 1 || !part.starts_with('0'))
            && part.parse::<u16>().is_ok_and(|value| value <= 255)
    };
    // Deo IPv6 adrese: jedna do četiri heksadecimalne cifre.
    let hex = |part: &str| {
        // Nule na početku ovde ne smetaju.
        let digits = part.bytes().all(|b| b.is_ascii_hexdigit());
        digits && (1..=4).contains(&part.len())
    };
    // `split` čuva i prazne delove, pa se tačka na kraju ili dve
    // dvotačke zaredom vide kao prazan tekst.
    let parts = |mark: char| query_ip.split(mark);
    let answer = if parts('.').count() == 4 && parts('.').all(decimal) {
        "IPv4"
    } else if parts(':').count() == 8 && parts(':').all(hex) {
        "IPv6"
    } else {
        "Neither"
    };
    answer.to_string()
}
