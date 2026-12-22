use std::mem::size_of_val;

/// Slika jednog slova: 16 × 16 piksela, po bajt za nijansu sive.
pub struct Glyph {
    pub letter: char,
    pub pixels: [u8; 256],
}

/// Zamena za pravo crtanje iz fonta, koje je skupo i spaja krive.
fn rasterize(letter: char) -> Glyph {
    let shade = (u32::from(letter) % 256) as u8;
    let pixels = [shade; 256];
    Glyph { letter, pixels }
}

/// Umesto pokazivača, redni broj slike u tabeli iste strane.
#[derive(Clone, Copy)]
pub struct Placed {
    pub glyph: u16,
    pub x: u16,
}

/// Strana drži i slike i slova, pa broj uvek pripada pravoj tabeli.
#[derive(Default)]
pub struct Page {
    glyphs: Vec<Glyph>,
    placed: Vec<Placed>,
}

impl Page {
    /// `None` kad ima više različitih slova nego što staje u `u16`.
    pub fn typeset(text: &str) -> Option<Page> {
        let mut page = Page::default();
        for (column, letter) in text.chars().enumerate() {
            if letter == ' ' {
                continue;
            }
            let x = column as u16 * 16;
            let glyph = page.index_of(letter)?;
            page.placed.push(Placed { glyph, x });
        }
        Some(page)
    }

    fn index_of(&mut self, letter: char) -> Option<u16> {
        // Tabela je mala, pa je dovoljno proći kroz nju redom.
        let known = self.glyphs.iter().position(|g| g.letter == letter);
        let index = known.unwrap_or_else(|| {
            self.glyphs.push(rasterize(letter));
            self.glyphs.len() - 1
        });
        u16::try_from(index).ok()
    }

    /// Od slova na strani do njegove slike: jedno čitanje iz tabele.
    pub fn image(&self, placed: &Placed) -> &Glyph {
        &self.glyphs[usize::from(placed.glyph)]
    }

    pub fn placed(&self) -> &[Placed] {
        &self.placed
    }

    pub fn bytes(&self) -> usize {
        size_of_val(self.placed()) + size_of_val(self.glyphs.as_slice())
    }
}
