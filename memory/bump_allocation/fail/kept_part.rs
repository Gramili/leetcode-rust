pub fn run(n: usize) -> String {
    let mut room = vec![b'-'; 16];
    let mut bump = Bump { rest: &mut room };
    let a = bump.alloc(n, b'a');
    // Novi krug, a deo iz starog se još koristi.
    let mut next = Bump { rest: &mut room };
    let b = next.alloc(2, b'b');
    format!("{a:?} {b:?}")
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
