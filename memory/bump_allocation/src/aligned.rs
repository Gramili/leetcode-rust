use std::alloc::Layout;

pub fn run(n: usize) -> String {
    let text = Layout::array::<u8>(n).expect("kratak tekst");
    let number = Layout::new::<u64>();

    let mut first = Bump { used: 0 };
    first.place(text);
    first.place(number);

    // Iste dve vrednosti, obrnutim redom.
    let mut second = Bump { used: 0 };
    second.place(number);
    second.place(text);

    format!("{} {}", first.used, second.used)
}

pub struct Bump {
    pub used: usize,
}

impl Bump {
    /// Prvo slobodno mesto deljivo poravnanjem.
    pub fn place(&mut self, layout: Layout) -> usize {
        let at = self.used.next_multiple_of(layout.align());
        self.used = at + layout.size();
        at
    }
}
