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

pub struct Rect {
    pub a: u64,
    pub b: u64,
}

impl Area for Rect {
    fn area(&self) -> u64 {
        self.a * self.b
    }
}

pub fn run(n: u64) -> u64 {
    // Koja je vrsta, zna se tek dok program radi.
    let shape: Box<dyn Area> = if n > 3 {
        Box::new(Rect { a: n, b: 2 })
    } else {
        Box::new(Square { side: n })
    };
    twice(*shape)
}

fn twice(shape: dyn Area) -> u64 {
    2 * shape.area()
}
