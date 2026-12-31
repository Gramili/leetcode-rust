use std::io::{self, Write};

/// Arhiva: podaci svih fajlova, pa spisak imena i dužina, pa `KRAJ n`.
/// Nedovršena arhiva nema spisak, i čitač je odbija.
#[must_use = "bez finish() arhiva nema spisak"]
pub struct Archive<W: Write> {
    out: W,
    index: String,
    count: usize,
}

impl<W: Write> Archive<W> {
    pub fn new(out: W) -> Self {
        Archive {
            out,
            index: String::new(),
            count: 0,
        }
    }

    pub fn add(&mut self, name: &str, data: &[u8]) -> io::Result<()> {
        self.out.write_all(data)?;
        self.index += &format!("{name} {}\n", data.len());
        self.count += 1;
        Ok(())
    }

    /// Dopisuje spisak i vraća ono u šta se pisalo.
    pub fn finish(mut self) -> io::Result<W> {
        let end = format!("{}KRAJ {}\n", self.index, self.count);
        self.out.write_all(end.as_bytes())?;
        // Ako je ispod bafer, i njegova greška mora da stigne sada.
        self.out.flush()?;
        Ok(self.out)
    }
}

/// Kad vrati `Ok`, pozivalac briše originale.
pub fn backup<W: Write>(files: &[(&str, &[u8])], out: W) -> io::Result<()> {
    let mut archive = Archive::new(out);
    for (name, data) in files {
        archive.add(name, data)?;
    }
    archive.finish()?;
    Ok(())
}
