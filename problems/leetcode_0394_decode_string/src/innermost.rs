//! Zamena najdublje zagrade: raspakuj jednu, pa kreni od početka.
//! Vreme O(n · (n + L)), memorija O(n + L); n je dužina zapisa, a L izlaza.

pub fn decode_string(s: String) -> String {
    let mut text = s;
    // Prva zatvorena zagrada u tekstu uvek zatvara neku bez zagrada u sebi.
    while let Some(close) = text.find(']') {
        // Njen par je najbliža otvorena levo od nje.
        let open = text[..close].rfind('[').unwrap();
        // Broj ima jednu, dve ili tri cifre, pa se broje unazad.
        let before = text[..open].bytes().rev();
        let digits = before.take_while(u8::is_ascii_digit).count();
        let count = text[open - digits..open].parse().unwrap();
        let unpacked = text[open + 1..close].repeat(count);
        // Broj i obe zagrade nestaju, a sve iza njih se pomera.
        text.replace_range(open - digits..=close, &unpacked);
    }
    text
}
