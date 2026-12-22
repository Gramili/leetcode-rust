//! Prvi poziv pročita ceo fajl u `Vec`, a svaki poziv posle samo
//! prepiše sledeći deo. Vreme O(dužina fajla) za prvi poziv, a O(n) za
//! ostale; dodatna memorija O(dužina fajla).

pub struct Reader<F> {
    read4: F,
    file: Vec<u8>,
    loaded: bool,
    // Koliko je znakova već predato.
    pos: usize,
}

impl<F: FnMut(&mut [u8; 4]) -> usize> Reader<F> {
    pub fn new(read4: F) -> Self {
        Reader {
            read4,
            file: Vec::new(),
            loaded: false,
            pos: 0,
        }
    }

    pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {
        if !self.loaded {
            let mut buf4 = [0u8; 4];
            loop {
                let got = (self.read4)(&mut buf4);
                self.file.extend_from_slice(&buf4[..got]);
                if got < 4 {
                    break;
                }
            }
            self.loaded = true;
        }
        // Sledećih n znakova, ili manje ako je fajl kraći.
        let total = (self.file.len() - self.pos).min(n);
        buf[..total].copy_from_slice(&self.file[self.pos..self.pos + total]);
        self.pos += total;
        total
    }
}
