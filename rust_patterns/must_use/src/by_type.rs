/// Koliko je komada stvarno prešlo. Oznaka stoji na tipu, pa važi
/// za svaku funkciju koja ga vrati, i za one koje tek dolaze.
#[must_use = "može da pređe manje nego što je traženo"]
pub struct Moved {
    pub done: u32,
}

/// Polica sa ograničenim mestom.
pub struct Shelf {
    pub count: u32,
    pub limit: u32,
}

impl Shelf {
    /// Uzima najviše koliko ima.
    pub fn take(&mut self, n: u32) -> Moved {
        let done = n.min(self.count);
        self.count -= done;
        Moved { done }
    }

    /// Vraća na policu najviše koliko staje.
    pub fn put(&mut self, n: u32) -> Moved {
        let done = n.min(self.limit - self.count);
        self.count += done;
        Moved { done }
    }
}

pub enum Move {
    Take(u32),
    Put(u32),
}

/// Radni dan: menja policu i vraća koliko komada piše u knjizi.
pub fn day(shelf: &mut Shelf, moves: &[Move]) -> i64 {
    let mut book = i64::from(shelf.count);
    for step in moves {
        match *step {
            Move::Take(n) => {
                let moved = shelf.take(n);
                book -= i64::from(moved.done);
            }
            Move::Put(n) => {
                let moved = shelf.put(n);
                book += i64::from(moved.done);
            }
        }
    }
    book
}
