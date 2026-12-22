//! Kao bafer u strukturi, ali kad ostatka nema, a u `buf` staju cela 4
//! znaka, read4 piše pravo u `buf`. Vreme O(n) po pozivu, memorija O(1).

pub struct Reader<F> {
    read4: F,
    // Nepotrošen ostatak poslednjeg kratkog čitanja: buf4[pos..len].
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
        // Prvo ono što je ostalo od prethodnog poziva.
        let mut total = (self.len - self.pos).min(n);
        buf[..total].copy_from_slice(&self.buf4[self.pos..self.pos + total]);
        self.pos += total;
        // Ostatak je bio dovoljan; čest slučaj kad se traži malo.
        if total == n {
            return total;
        }
        // Ostatak je potrošen. Dok ima mesta za cela 4 znaka, read4 piše
        // pravo u buf i nema drugog kopiranja.
        while n - total >= 4 {
            let chunk: &mut [u8; 4] = (&mut buf[total..total + 4]).try_into().unwrap();
            let got = (self.read4)(chunk);
            total += got;
            if got < 4 {
                return total;
            }
        }
        // Za poslednjih 1 do 3 mesta čita se u bafer, a višak ostaje
        // sledećem pozivu.
        if total < n {
            self.len = (self.read4)(&mut self.buf4);
            let take = self.len.min(n - total);
            buf[total..total + take].copy_from_slice(&self.buf4[..take]);
            self.pos = take;
            total += take;
        }
        total
    }
}
