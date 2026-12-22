//! Stek u samom tekstu: rezultat se piše preko početka ulaza.
//! Vreme O(n), dodatna memorija O(1).

pub fn simplify_path(path: String) -> String {
    let mut text = path.into_bytes();
    // text[..write] je skraćena putanja dosad, u obliku "/a/b". Za koren
    // je prazna.
    let mut write = 0;
    let mut read = 0;

    while read < text.len() {
        // Deo između dve kose crte: text[read..end].
        let rest = &text[read..];
        let length = rest.iter().position(|&c| c == b'/');
        let end = read + length.unwrap_or(rest.len());

        match &text[read..end] {
            b"" | b"." => {}
            b".." => {
                // Skini poslednje ime zajedno sa crtom ispred njega. Za
                // koren crte nema, i write ostaje 0.
                let last = text[..write].iter().rposition(|&c| c == b'/');
                write = last.unwrap_or(0);
            }
            _ => {
                // Upisano nikad nije duže od pročitanog, pa se preko
                // nepročitanog dela ne prelazi.
                text[write] = b'/';
                text.copy_within(read..end, write + 1);
                write += 1 + end - read;
            }
        }
        // Preskoči i kosu crtu iza dela.
        read = end + 1;
    }

    if write == 0 {
        return "/".to_string();
    }
    text.truncate(write);
    // Sečeno je samo na kosim crtama, pa je tekst i dalje ispravan UTF-8.
    String::from_utf8(text).unwrap()
}
