pub trait Cost {
    fn cost(&self) -> u64;
}

impl Cost for u8 {
    fn cost(&self) -> u64 {
        u64::from(*self)
    }
}

impl Cost for u64 {
    fn cost(&self) -> u64 {
        *self * 10
    }
}

// Posebna verzija za svaki tip; tip se vidi u samoj funkciji.
fn direct<T: Cost>(item: &T) -> u64 {
    item.cost()
}

// Jedna verzija za sve; tip putuje uz adresu, kao tabela metoda.
fn through(any: &dyn Cost) -> u64 {
    any.cost()
}

pub fn run(n: u64) -> u64 {
    let small = n as u8;
    let large = n;
    let a = direct(&small) + direct(&large);
    let b = through(&small) + through(&large);
    a + b
}
