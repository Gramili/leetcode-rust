pub fn run(n: usize) -> String {
    let mut room = vec![b'-'; 16];
    for (size, name) in [(n, b'a'), (2, b'b')] {
        // Novi krug: opet ceo prostor, od početka.
        let mut bump = Bump { rest: &mut room };
        bump.alloc(size, name);
    }
    String::from_utf8_lossy(&room).into_owned()
}

pub struct Bump<'a> {
    // Još neizdat deo prostora.
    pub rest: &'a mut [u8],
}

impl<'a> Bump<'a> {
    /// Otkine početak ostatka. Kad nema dovoljno, ostatak se ne dira.
    pub fn alloc(&mut self, size: usize, name: u8) -> Option<&'a mut [u8]> {
        let part = self.rest.split_off_mut(..size)?;
        part.fill(name);
        Some(part)
    }
}
