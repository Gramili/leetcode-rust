//! Bafer od 4 mesta pripada strukturi, pa ono što jedan poziv pročita a
//! ne potroši čeka sledeći. Vreme O(n) po pozivu, dodatna memorija O(1).

pub struct Reader<F> {
    read4: F,
    // Poslednje što je read4 doneo; važeći deo je buf4[pos..len].
    buf4: [u8; 4],
    pos: usize,
    len: usize,
}

impl<F: FnMut(&mut [u8; 4]) -> usize> Reader<F> {
    pub fn new(read4: F) -> Self {
        Reader {
            read4,
            buf4: [0; 4],
            pos: 0,
            len: 0,
        }
    }

    pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {
        let mut total = 0;
        while total < n {
            // Ostatak je potrošen: dopuni bafer iz fajla.
            if self.pos == self.len {
                self.len = (self.read4)(&mut self.buf4);
                self.pos = 0;
                // Ni jedan znak više: fajl je gotov.
                if self.len == 0 {
                    break;
                }
            }
            // Iz bafera onoliko koliko ima, ali ne preko n.
            let take = (self.len - self.pos).min(n - total);
            buf[total..total + take].copy_from_slice(&self.buf4[self.pos..self.pos + take]);
            self.pos += take;
            total += take;
        }
        total
    }
}
