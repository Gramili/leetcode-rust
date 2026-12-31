pub fn run(n: usize) -> String {
    let mut pool = Pool::empty();
    for name in *b"abcd" {
        pool.alloc(4, name);
    }
    // Oslobađaju se b i c, dva suseda.
    pool.dealloc(4, 4);
    pool.dealloc(8, 4);
    let place = pool.alloc(n, b'e');
    format!("{place:?}")
}

pub struct Pool {
    pub bytes: Vec<u8>,
    // Slobodni delovi, redom po mestu: (mesto, dužina).
    pub free: Vec<(usize, usize)>,
}

impl Pool {
    pub fn empty() -> Pool {
        let mut free = Vec::with_capacity(8);
        free.push((0, 16));
        let bytes = vec![b'-'; 16];
        Pool { bytes, free }
    }

    /// Prvi slobodan deo koji je dovoljno velik.
    pub fn alloc(&mut self, size: usize, name: u8) -> Option<usize> {
        let i = self.free.iter().position(|hole| hole.1 >= size)?;
        let (at, len) = self.free[i];
        if len == size {
            self.free.remove(i);
        } else {
            // Višak ostaje slobodan, iza zauzetog dela.
            self.free[i] = (at + size, len - size);
        }
        self.bytes[at..at + size].fill(name);
        Some(at)
    }

    /// Slobodan deo se spoji sa susedima, ako ih dodiruje.
    pub fn dealloc(&mut self, at: usize, size: usize) {
        let i = self.free.partition_point(|hole| hole.0 < at);
        self.free.insert(i, (at, size));
        if i + 1 < self.free.len() && at + size == self.free[i + 1].0 {
            let (_, len) = self.free.remove(i + 1);
            self.free[i].1 += len;
        }
        if i > 0 && self.free[i - 1].0 + self.free[i - 1].1 == at {
            let (_, len) = self.free.remove(i);
            self.free[i - 1].1 += len;
        }
    }
}
