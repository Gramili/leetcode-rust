/// Polica sa ograničenim mestom.
pub struct Shelf {
    pub count: u32,
    pub limit: u32,
}

impl Shelf {
    /// Uzima najviše koliko ima. Vraća koliko je zaista uzeto.
    pub fn take(&mut self, n: u32) -> u32 {
        let done = n.min(self.count);
        self.count -= done;
        done
    }

    /// Vraća na policu najviše koliko staje, i kaže koliko je stalo.
    pub fn put(&mut self, n: u32) -> u32 {
        let done = n.min(self.limit - self.count);
        self.count += done;
        done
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
                shelf.take(n);
                // Upisano je koliko je traženo, a ne koliko je uzeto.
                book -= i64::from(n);
            }
            Move::Put(n) => {
                shelf.put(n);
                book += i64::from(n);
            }
        }
    }
    book
}
