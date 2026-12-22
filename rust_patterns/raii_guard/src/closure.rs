use std::cell::RefCell;
use std::collections::BTreeMap;

/// Stanje u magacinu: artikal i količina. Zamenjuje pravu bazu.
pub type Stock = BTreeMap<String, u32>;

#[derive(Debug, PartialEq)]
pub enum Error {
    PoolEmpty,
    Unknown,
    TooFew,
}

/// Jedna veza ka bazi. Broj služi samo da se vidi koja je.
pub struct Conn {
    pub id: u32,
}

impl Conn {
    pub fn read(&self, stock: &Stock, name: &str) -> Result<u32, Error> {
        stock.get(name).copied().ok_or(Error::Unknown)
    }

    pub fn write(&self, stock: &mut Stock, name: &str, left: u32) {
        stock.insert(name.to_string(), left);
    }
}

/// Ograničen broj otvorenih veza, koje se pozajmljuju i vraćaju.
pub struct Pool {
    idle: RefCell<Vec<Conn>>,
}

impl Pool {
    pub fn new(size: u32) -> Pool {
        let idle = (1..=size).rev().map(|id| Conn { id }).collect();
        Pool {
            idle: RefCell::new(idle),
        }
    }

    pub fn free(&self) -> usize {
        self.idle.borrow().len()
    }

    /// Uzme vezu, pozajmi je poslu, pa je vrati u skup.
    pub fn with_connection<R>(
        &self,
        work: impl FnOnce(&Conn) -> Result<R, Error>,
    ) -> Result<R, Error> {
        // I ovde radi čuvar, samo ga pozivalac ne vidi. Bez njega bi
        // panika u poslu preskočila vraćanje.
        struct Back<'a>(&'a Pool, Option<Conn>);
        impl Drop for Back<'_> {
            fn drop(&mut self) {
                self.0.idle.borrow_mut().extend(self.1.take());
            }
        }

        let conn = self.idle.borrow_mut().pop();
        let conn = conn.ok_or(Error::PoolEmpty)?;
        let mut back = Back(self, None);
        // Veza je sada u čuvaru, a posao dobija samo pozajmicu.
        work(back.1.insert(conn))
    }
}

/// Izdaje robu iz magacina i vraća koliko je ostalo.
pub fn withdraw(
    pool: &Pool,
    stock: &mut Stock,
    name: &str,
    // Koliko komada se traži.
    qty: u32,
) -> Result<u32, Error> {
    pool.with_connection(|conn| {
        // Upitnik i return ovde izlaze samo iz zatvorenja.
        let left = conn.read(stock, name)?;
        if left < qty {
            return Err(Error::TooFew);
        }
        conn.write(stock, name, left - qty);
        Ok(left - qty)
    })
}
