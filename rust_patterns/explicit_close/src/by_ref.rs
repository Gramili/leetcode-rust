use std::io::{self, Write};

/// Arhiva: podaci svih fajlova, pa spisak imena i dužina, pa `KRAJ n`.
pub struct Archive<W: Write> {
    out: W,
    index: String,
    count: usize,
    closed: bool,
}

impl<W: Write> Archive<W> {
    pub fn new(out: W) -> Self {
        Archive {
            out,
            index: String::new(),
            count: 0,
            closed: false,
        }
    }

    pub fn add(&mut self, name: &str, data: &[u8]) -> io::Result<()> {
        // Zatvorena arhiva i dalje postoji, pa svaka metoda mora da pita.
        if self.closed {
            return Err(io::Error::other("arhiva je zatvorena"));
        }
        self.out.write_all(data)?;
        self.index += &format!("{name} {}\n", data.len());
        self.count += 1;
        Ok(())
    }

    pub fn close(&mut self) -> io::Result<()> {
        if self.closed {
            return Ok(());
        }
        // Pre upisa: posle greške spisak ne sme da krene još jednom.
        self.closed = true;
        let end = format!("{}KRAJ {}\n", self.index, self.count);
        self.out.write_all(end.as_bytes())?;
        self.out.flush()
    }
}

impl<W: Write> Drop for Archive<W> {
    fn drop(&mut self) {
        // Mreža za onoga ko zaboravi; greška se i ovde gubi.
        let _ = self.close();
    }
}

/// Kad vrati `Ok`, pozivalac briše originale.
pub fn backup<W: Write>(files: &[(&str, &[u8])], out: W) -> io::Result<()> {
    let mut archive = Archive::new(out);
    for (name, data) in files {
        archive.add(name, data)?;
    }
    archive.close()?;
    Ok(())
}
