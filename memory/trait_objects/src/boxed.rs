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
    // Iz tipa se više ne vidi da je unutra Square.
    let shape: Box<dyn Area> = Box::new(Square { side: n });
    shape.area()
}
