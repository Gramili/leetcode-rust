//! Izvor daje podatke u komadima svoje veličine (paketi, stranice API-ja,
//! blokovi uređaja), a program traži tačno n bajtova, ili red po red, bez
//! gubljenja ostatka između dva čitanja.
//!
//! U Rustu je dogovor za to `std::io::Read`: kad izvor jednom postane
//! `Read`, `read_exact`, `BufReader` i `read_to_end` rade sami.

use std::io::{self, Read};

/// Pretvara izvor komada u `Read`. `next` daje sledeći komad, ili `None` na
/// kraju. Neiskorišćen deo komada čeka u strukturi za sledeći poziv: to je
/// ostatak iz zadatka 158.
pub struct ChunkReader<F> {
    next: F,
    chunk: Vec<u8>,
    at: usize,
}

impl<F: FnMut() -> Option<Vec<u8>>> ChunkReader<F> {
    pub fn new(next: F) -> Self {
        Self {
            next,
            chunk: Vec::new(),
            at: 0,
        }
    }
}

impl<F: FnMut() -> Option<Vec<u8>>> Read for ChunkReader<F> {
    fn read(&mut self, buf: &mut [u8]) -> io::Result<usize> {
        // Prazni komadi se preskaču; 0 znači samo kraj izvora.
        while self.at == self.chunk.len() {
            match (self.next)() {
                Some(chunk) => (self.chunk, self.at) = (chunk, 0),
                None => return Ok(0),
            }
        }
        let n = buf.len().min(self.chunk.len() - self.at);
        buf[..n].copy_from_slice(&self.chunk[self.at..self.at + n]);
        self.at += n;
        Ok(n)
    }
}

/// Tačno `n` bajtova, ili greška `UnexpectedEof` ako izvor ranije stane.
/// Jedan `read` sme da vrati i manje nego što je traženo, pa se ne
/// oslanjaj na njega za tačnu dužinu.
pub fn read_n(source: &mut impl Read, n: usize) -> io::Result<Vec<u8>> {
    let mut out = vec![0; n];
    source.read_exact(&mut out)?;
    Ok(out)
}

/// Zapisi sa dužinom ispred (4 bajta, veliki endijan), kao u mnogim
/// mrežnim protokolima. `None` na čistom kraju izvora, a `UnexpectedEof`
/// kad izvor stane usred zapisa, pa i usred same dužine.
pub fn read_framed(source: &mut impl Read) -> io::Result<Option<Vec<u8>>> {
    let mut len = [0; 4];
    // `read_exact` ne kaže da li je pre kraja išta pročitano, a baš to deli
    // uredan kraj od prekinutog zapisa. Zato se dužina čita ručno.
    let mut got = 0;
    while got < len.len() {
        match source.read(&mut len[got..]) {
            Ok(0) if got == 0 => return Ok(None),
            Ok(0) => return Err(io::ErrorKind::UnexpectedEof.into()),
            Ok(n) => got += n,
            Err(e) if e.kind() == io::ErrorKind::Interrupted => {}
            Err(e) => return Err(e),
        }
    }
    read_n(source, u32::from_be_bytes(len) as usize).map(Some)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::{BufRead, BufReader};

    /// Izvor koji vraća komade nezgodnih dužina, i poneki prazan.
    fn pieces(text: &[u8], sizes: &[usize]) -> impl FnMut() -> Option<Vec<u8>> {
        let (text, sizes) = (text.to_vec(), sizes.to_vec());
        let (mut at, mut k) = (0, 0);
        move || {
            if at == text.len() {
                return None;
            }
            let len = sizes[k % sizes.len()].min(text.len() - at);
            k += 1;
            at += len;
            Some(text[at - len..at].to_vec())
        }
    }

    #[test]
    fn exact_reads_across_chunks() {
        let mut r = ChunkReader::new(pieces(b"abcdefghijk", &[4, 0, 3, 1]));
        assert_eq!(read_n(&mut r, 2).unwrap(), b"ab");
        // Ostatak prvog komada ide uz sledeće.
        assert_eq!(read_n(&mut r, 6).unwrap(), b"cdefgh");
        assert_eq!(
            read_n(&mut r, 5).unwrap_err().kind(),
            io::ErrorKind::UnexpectedEof
        );

        let lines = BufReader::new(ChunkReader::new(pieces(b"prvi\ndrugi\ntreci", &[3])));
        let all: Vec<String> = lines.lines().map(Result::unwrap).collect();
        assert_eq!(all, ["prvi", "drugi", "treci"]);
    }

    #[test]
    fn framed_records() {
        let mut data = Vec::new();
        for record in [&b"zdravo"[..], b"", b"svete"] {
            data.extend_from_slice(&(record.len() as u32).to_be_bytes());
            data.extend_from_slice(record);
        }
        let mut r = ChunkReader::new(pieces(&data, &[3, 5]));
        let mut got = Vec::new();
        while let Some(record) = read_framed(&mut r).unwrap() {
            got.push(record);
        }
        assert_eq!(got, [b"zdravo".to_vec(), vec![], b"svete".to_vec()]);
    }

    #[test]
    fn cut_record_is_an_error_not_an_end() {
        // Prazan izvor je uredan kraj; svaki prekid posle toga je greška,
        // i usred dužine i usred sadržaja.
        let whole = [0, 0, 0, 2, b'o', b'k'];
        for cut in 0..=whole.len() {
            let mut r = ChunkReader::new(pieces(&whole[..cut], &[1, 2]));
            let got = read_framed(&mut r).map_err(|e| e.kind());
            match cut {
                0 => assert_eq!(got, Ok(None)),
                6 => assert_eq!(got, Ok(Some(b"ok".to_vec()))),
                _ => assert_eq!(got, Err(io::ErrorKind::UnexpectedEof), "{cut}"),
            }
        }
    }
}
