pub fn run(n: usize) -> String {
    let mut room = vec![b'-'; 16];
    let mut bump = Bump { rest: &mut room };
    let a = bump.alloc(2, b'a');
    let b = bump.alloc(n, b'b');
    let c = bump.alloc(6, b'c');
    // Sva tri dela važe u isto vreme.
    let all = a.is_some() && b.is_some() && c.is_some();
    format!("{all}, slobodno {}", bump.rest.len())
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
