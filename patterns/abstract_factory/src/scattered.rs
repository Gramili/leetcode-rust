/// Svetlina teksta i podloge, od 0 (crno) do 100 (belo).
pub struct Look {
    pub text: u8,
    pub back: u8,
}

pub fn look(text: u8, back: u8) -> Look {
    Look { text, back }
}

#[derive(Clone, Copy, PartialEq)]
pub enum Theme {
    Light,
    Dark,
}

/// Podloga prozora na kojoj stoje svi delovi.
pub fn window(theme: Theme) -> u8 {
    if theme == Theme::Dark { 14 } else { 96 }
}

/// Dugme samo bira izgled; ono ima i svoju podlogu.
pub fn button(theme: Theme) -> Look {
    if theme == Theme::Dark {
        look(5, 75)
    } else {
        look(100, 40)
    }
}

/// Polje za unos ponavlja isti izbor.
pub fn field(theme: Theme) -> Look {
    if theme == Theme::Dark {
        look(90, 25)
    } else {
        look(10, 100)
    }
}

/// Kućica je starija od tamne teme. Nema svoju podlogu, pa se njen
/// tekst vidi pravo na prozoru, kakav god on bio.
pub fn checkbox(window: u8) -> Look {
    look(10, window)
}

/// Koliko delova ne može da se pročita (razlika manja od 50).
pub fn unreadable(theme: Theme, parts: &[&str]) -> usize {
    let back = window(theme);
    let mut count = 0;
    for &part in parts {
        let seen = match part {
            "dugme" => button(theme),
            "polje" => field(theme),
            _ => checkbox(back),
        };
        if seen.text.abs_diff(seen.back) < 50 {
            count += 1;
        }
    }
    count
}
