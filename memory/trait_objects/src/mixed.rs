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
    let shapes: Vec<Box<dyn Area>> =
        vec![Box::new(Square { side: n }), Box::new(Rect { a: n, b: 2 })];
    let mut total = 0;
    for s in &shapes {
        // Isti red, a svaki put druga funkcija.
        total += s.area();
    }
    total
}
