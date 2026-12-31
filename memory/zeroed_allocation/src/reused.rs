/// Prostor koji je stigao prazan, i izdaje se u jednakim delovima.
struct Pool {
    bytes: Vec<u8>,
    size: usize,
    /// Od ovog mesta nadalje još niko nije ništa dobio.
    fresh: usize,
    /// Mesto vraćenog dela, ako ga ima.
    free: Option<usize>,
}

impl Pool {
    /// Mesto dela punog nula, i koliko ih je trebalo upisati.
    fn alloc_zeroed(&mut self) -> (usize, usize) {
        if let Some(at) = self.free.take() {
            // U vraćenom delu su tuđi bajtovi.
            self.bytes[at..at + self.size].fill(0);
            return (at, self.size);
        }
        let at = self.fresh;
        self.fresh += self.size;
        // Ovde još niko nije pisao: nule su već tu.
        (at, 0)
    }

    /// Bajtove ne dira; samo zapamti da je deo slobodan.
    fn dealloc(&mut self, at: usize) {
        self.free = Some(at);
    }
}

pub fn run(n: usize) -> String {
    let bytes = vec![0; 8];
    let mut pool = Pool {
        bytes,
        size: n,
        fresh: 0,
        free: None,
    };
    let (a, first) = pool.alloc_zeroed();
    pool.bytes[a..a + n].fill(7);
    pool.dealloc(a);
    let (_b, second) = pool.alloc_zeroed();
    let (_c, third) = pool.alloc_zeroed();
    format!("{first} {second} {third}")
}
