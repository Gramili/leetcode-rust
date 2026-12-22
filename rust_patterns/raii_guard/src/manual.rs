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

    pub fn take(&self) -> Result<Conn, Error> {
        self.idle.borrow_mut().pop().ok_or(Error::PoolEmpty)
    }

    /// Ko uzme vezu, dužan je da je vrati. To piše samo ovde.
    pub fn give_back(&self, conn: Conn) {
        self.idle.borrow_mut().push(conn);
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
    let conn = pool.take()?;
    // Nepoznat artikal izlazi već odavde.
    let left = conn.read(stock, name)?;
    if left < qty {
        return Err(Error::TooFew);
    }
    conn.write(stock, name, left - qty);
    // Dovde stigne samo zahtev koji nigde nije pukao.
    pool.give_back(conn);
    Ok(left - qty)
}
