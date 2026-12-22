/// Svetlina teksta i podloge, od 0 (crno) do 100 (belo).
pub struct Look {
    pub text: u8,
    pub back: u8,
}

pub fn look(text: u8, back: u8) -> Look {
    Look { text, back }
}

/// Cela tema je pet brojeva. Nijedno polje ne može da se izostavi,
/// jer prevodilac ne prihvata strukturu kojoj polje nedostaje.
pub struct Palette {
    pub window: u8,
    pub text: u8,
    pub field: u8,
    pub button: u8,
    pub on_button: u8,
}

pub const LIGHT: Palette = Palette {
    window: 96,
    text: 10,
    field: 100,
    button: 40,
    on_button: 100,
};

pub const DARK: Palette = Palette {
    window: 14,
    text: 90,
    field: 25,
    button: 75,
    on_button: 5,
};

/// Jedino mesto na kome se tema bira.
pub fn palette_for(theme: &str) -> Option<&'static Palette> {
    match theme {
        "svetla" => Some(&LIGHT),
        "tamna" => Some(&DARK),
        _ => None,
    }
}

// Svaki deo je napisan jednom, za sve teme.

pub fn button(p: &Palette) -> Look {
    look(p.on_button, p.button)
}

pub fn field(p: &Palette) -> Look {
    look(p.text, p.field)
}

pub fn checkbox(p: &Palette) -> Look {
    look(p.text, p.window)
}

/// Koliko delova ne može da se pročita (razlika manja od 50).
pub fn unreadable(p: &Palette, parts: &[&str]) -> usize {
    let mut count = 0;
    for &part in parts {
        let seen = match part {
            "dugme" => button(p),
            "polje" => field(p),
            _ => checkbox(p),
        };
        if seen.text.abs_diff(seen.back) < 50 {
            count += 1;
        }
    }
    count
}
