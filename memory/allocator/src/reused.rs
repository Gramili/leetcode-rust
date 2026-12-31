pub fn run(n: usize) -> String {
    let mut pool = Pool::empty();
    pool.alloc(2, b'a');
    let b = pool.alloc(8, b'b').expect("prostor je prazan");
    pool.alloc(2, b'c');
    pool.dealloc(b, 8);
    let d = pool.alloc(n, b'd');
    // Broj mesta je ostao u b i posle oslobađanja.
    let seen = pool.bytes[b] as char;
    format!("{d:?}, b: {seen}")
}

struct Pool {
    bytes: Vec<u8>,
    // Slobodni delovi, redom po mestu: (mesto, dužina).
    free: Vec<(usize, usize)>,
}

impl Pool {
    fn empty() -> Pool {
        let mut free = Vec::with_capacity(8);
        free.push((0, 16));
        let bytes = vec![b'-'; 16];
        Pool { bytes, free }
    }

    /// Prvi slobodan deo koji je dovoljno velik.
    fn alloc(&mut self, size: usize, name: u8) -> Option<usize> {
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

    /// Bajtovi se ne brišu; menja se samo spisak.
    fn dealloc(&mut self, at: usize, size: usize) {
        let i = self.free.partition_point(|hole| hole.0 < at);
        self.free.insert(i, (at, size));
    }
}
