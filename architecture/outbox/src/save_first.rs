/// Program je pao. Memorija je nestala; baza i red su ostali.
#[derive(Debug, PartialEq)]
pub struct Crash;

/// Urađeno do kraja, ili prekinuto padom.
pub type Done = Result<(), Crash>;

/// Struja: nestane na zadatom mestu, jednom. Bez toga pad ne bi mogao
/// da se ponovi u testu.
#[derive(Default)]
pub struct Power {
    /// Koliko opasnih mesta prođe pre pada; `None` znači da pada nema.
    pub left: Option<u32>,
}

impl Power {
    /// Zove se između dva upisa, tamo gde pad pravi štetu.
    pub fn step(&mut self) -> Done {
        match self.left {
            Some(0) => {
                // Posle ponovnog pokretanja struje opet ima.
                self.left = None;
                Err(Crash)
            }
            Some(n) => {
                self.left = Some(n - 1);
                Ok(())
            }
            None => Ok(()),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Order {
    pub id: u32,
    pub total: u32,
}

/// Baza prodavnice.
#[derive(Default)]
pub struct Db {
    pub orders: Vec<Order>,
}

/// Red poruka, na drugom računaru. Iz njega čita magacin.
#[derive(Default)]
pub struct Queue {
    pub messages: Vec<u32>,
}

/// Prodavnica: njena baza, tuđ red poruka, i struja.
#[derive(Default)]
pub struct Shop {
    pub db: Db,
    pub queue: Queue,
    pub power: Power,
}

impl Shop {
    /// Prvo porudžbina u bazu, pa poruka magacinu.
    pub fn place(&mut self, order: Order) -> Done {
        self.db.orders.push(order);
        // Pad ovde: porudžbina postoji, a magacin za nju ne zna.
        self.power.step()?;
        self.queue.messages.push(order.id);
        Ok(())
    }
}
