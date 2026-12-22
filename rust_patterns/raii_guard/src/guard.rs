use std::cell::RefCell;
use std::collections::BTreeMap;
use std::ops::Deref;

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

    /// Umesto gole veze daje čuvara koji zna kome je vraća.
    pub fn take(&self) -> Result<Guard<'_>, Error> {
        let conn = self.idle.borrow_mut().pop();
        let conn = Some(conn.ok_or(Error::PoolEmpty)?);
        Ok(Guard { pool: self, conn })
    }
}

/// Dok čuvar postoji, veza je zauzeta. Kad nestane, slobodna je.
#[must_use = "bez imena se veza odmah vraća"]
pub struct Guard<'a> {
    pool: &'a Pool,
    // Option, da bi veza mogla da se iznese iz čuvara koji nestaje.
    conn: Option<Conn>,
}

impl Drop for Guard<'_> {
    fn drop(&mut self) {
        if let Some(conn) = self.conn.take() {
            self.pool.idle.borrow_mut().push(conn);
        }
    }
}

/// Kroz čuvara se metode veze zovu kao da je on sama veza.
impl Deref for Guard<'_> {
    type Target = Conn;

    fn deref(&self) -> &Conn {
        self.conn.as_ref().expect("vezu iznosi samo drop")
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
    let left = conn.read(stock, name)?;
    if left < qty {
        return Err(Error::TooFew);
    }
    conn.write(stock, name, left - qty);
    // Vraćanje veze se ne piše: dešava se na svakom izlazu.
    Ok(left - qty)
}
