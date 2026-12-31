use std::ffi::CString;

pub fn run(text: &str) -> String {
    let path = [text, "\0.png"].concat();
    // Provera koja gleda ceo tekst je zadovoljna.
    let picture = path.ends_with(".png");
    match CString::new(path) {
        Ok(_) => format!("slika: {picture}"),
        Err(e) => {
            let at = e.nul_position();
            format!("slika: {picture}, nula na mestu {at}")
        }
    }
}
