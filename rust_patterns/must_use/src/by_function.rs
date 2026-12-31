/// Polica sa ograničenim mestom.
pub struct Shelf {
    pub count: u32,
    pub limit: u32,
}

impl Shelf {
    /// Uzima najviše koliko ima. Vraća koliko je zaista uzeto.
    #[must_use = "može da uzme manje nego što je traženo"]
    pub fn take(&mut self, n: u32) -> u32 {
        let done = n.min(self.count);
        self.count -= done;
        done
    }

    /// Vraća na policu najviše koliko staje, i kaže koliko je stalo.
    // Dodata kasnije. Oznaku niko nije stavio, i ništa to ne javlja.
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
                // Ispravljeno posle upozorenja: koristi se šta je vraćeno.
                let done = shelf.take(n);
                book -= i64::from(done);
            }
            Move::Put(n) => {
                shelf.put(n);
                book += i64::from(n);
            }
        }
    }
    book
}
