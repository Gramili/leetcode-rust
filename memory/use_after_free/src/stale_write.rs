pub fn run(text: &str) -> String {
    let mut pool = Pool::empty();
    let note = pool.put(b"sastanak");
    pool.release(note);
    let pass = pool.put(text.as_bytes());
    // Obavljena beleška se precrtava, a mesto odavno nije njeno.
    pool.bytes[note] = b'*';
    let found = pool.read(pass, text.len());
    format!("{found}, ista: {}", found == text)
}

/// Dva mesta po osam bajtova i spisak slobodnih.
struct Pool {
    bytes: Vec<u8>,
    free: Vec<usize>,
}

impl Pool {
    fn empty() -> Pool {
        let bytes = vec![b'-'; 16];
        let free = vec![8, 0];
        Pool { bytes, free }
    }

    /// Uzima poslednje mesto sa spiska i upisuje slova.
    fn put(&mut self, word: &[u8]) -> usize {
        let at = self.free.pop().expect("nema slobodnih");
        self.bytes[at..at + word.len()].copy_from_slice(word);
        at
    }

    /// Slova ostaju gde su. Menja se samo spisak.
    fn release(&mut self, at: usize) {
        self.free.push(at);
    }

    fn read(&self, at: usize, len: usize) -> &str {
        std::str::from_utf8(&self.bytes[at..at + len]).expect("slova")
    }
}
