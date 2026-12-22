pub trait Area {
    fn area(&self) -> u64;
}

pub struct Square {
    pub side: u64,
}

impl Area for Square {
    fn area(&self) -> u64 {
        self.side * self.side
    }
}

pub fn run(n: u64) -> u64 {
    let square = Square { side: n };
    // Pogled od dva dela; na heap-u nema ničega.
    let shape: &dyn Area = &square;
    shape.area()
}
