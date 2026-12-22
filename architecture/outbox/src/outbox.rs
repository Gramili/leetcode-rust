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

/// Poruka koja čeka u bazi dok je pošiljalac ne odnese.
#[derive(Clone, Debug, PartialEq)]
pub struct Message {
    pub id: u32,
    pub sent: bool,
}

/// Baza prodavnice: porudžbine, i pored njih poruke za slanje.
#[derive(Clone, Default)]
pub struct Db {
    pub orders: Vec<Order>,
    pub outbox: Vec<Message>,
}

impl Db {
    /// Sve ili ništa. Radi se nad kopijom, koja tek na kraju zameni
    /// staro stanje. Prava baza ovo radi drugačije, uz isti ishod.
    pub fn transaction<F>(&mut self, work: F) -> Done
    where
        F: FnOnce(&mut Db) -> Done,
    {
        let mut draft = self.clone();
        // Pad unutra: kopija se baca, a staro stanje je netaknuto.
        work(&mut draft)?;
        *self = draft;
        Ok(())
    }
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
    /// Porudžbina i poruka idu u istu bazu, u istoj transakciji.
    pub fn place(&mut self, order: Order) -> Done {
        let id = order.id;
        self.db.transaction(|tx| {
            tx.orders.push(order);
            self.power.step()?;
            tx.outbox.push(Message { id, sent: false });
            Ok(())
        })
    }

    /// Pošiljalac: poseban posao koji odnosi ono što čeka.
    pub fn relay(&mut self) -> Done {
        for message in self.db.outbox.iter_mut().filter(|m| !m.sent) {
            self.queue.messages.push(message.id);
            // Pad ovde: poruka je otišla, a u bazi piše da nije.
            self.power.step()?;
            message.sent = true;
        }
        Ok(())
    }
}
