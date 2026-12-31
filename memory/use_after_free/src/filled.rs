pub fn run(text: &str) -> String {
    let mut pool = Pool::empty();
    let note = pool.put(b"sastanak");
    pool.release(note);
    let pass = pool.put(text.as_bytes());
    // Ista greška kao pre, ali se sada vidi.
    let seen = pool.read(note, 8);
    format!("{seen}, lozinka na {pass}")
}

/// Dva mesta po osam bajtova i spisak slobodnih.
pub struct Pool {
    pub bytes: Vec<u8>,
    free: Vec<usize>,
}

impl Pool {
    pub fn empty() -> Pool {
        let bytes = vec![b'-'; 16];
        let free = vec![8, 0];
        Pool { bytes, free }
    }

    /// Uzima poslednje mesto sa spiska i upisuje slova.
    pub fn put(&mut self, word: &[u8]) -> usize {
        let at = self.free.pop().expect("nema slobodnih");
        self.bytes[at..at + word.len()].copy_from_slice(word);
        at
    }

    /// Preko starih slova ide znak, a mesto staje na kraj reda.
    pub fn release(&mut self, at: usize) {
        self.bytes[at..at + 8].fill(b'#');
        self.free.insert(0, at);
    }

    pub fn read(&self, at: usize, len: usize) -> &str {
        std::str::from_utf8(&self.bytes[at..at + len]).expect("slova")
    }
}
