pub fn run(n: usize) -> String {
    let mut pool = Pool::empty();
    pool.alloc(n, b'a');
    let b = pool.alloc(n, b'b').expect("ima mesta");
    pool.dealloc(b);
    pool.dealloc(b); // isti blok, još jednom
    let c = pool.alloc(n, b'c').expect("ima mesta");
    let d = pool.alloc(n, b'd').expect("ima mesta");
    format!("{} {}", c.at, d.at)
}

/// Zauzet deo. Nije Copy, pa ima tačno jednog vlasnika.
struct Block {
    at: usize,
    size: usize,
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
    fn alloc(&mut self, size: usize, name: u8) -> Option<Block> {
        let i = self.free.iter().position(|hole| hole.1 >= size)?;
        let (at, len) = self.free[i];
        if len == size {
            self.free.remove(i);
        } else {
            // Višak ostaje slobodan, iza zauzetog dela.
            self.free[i] = (at + size, len - size);
        }
        self.bytes[at..at + size].fill(name);
        Some(Block { at, size })
    }

    /// Bajtovi se ne brišu; menja se samo spisak.
    fn dealloc(&mut self, block: Block) {
        let i = self.free.partition_point(|hole| hole.0 < block.at);
        self.free.insert(i, (block.at, block.size));
    }
}
