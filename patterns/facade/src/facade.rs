pub const PRICE: u32 = 500;

/// Podsistem: koliko komada je slobodno na lageru.
pub struct Stock {
    free: u32,
}

impl Stock {
    pub fn new(free: u32) -> Stock {
        Stock { free }
    }

    /// Odvaja robu za jednu porudžbinu, ako je ima dovoljno.
    pub fn reserve(&mut self, pieces: u32) -> bool {
        if pieces > self.free {
            return false;
        }
        self.free -= pieces;
        true
    }

    /// Vraća odvojenu robu kad porudžbina ipak propadne.
    pub fn release(&mut self, pieces: u32) {
        self.free += pieces;
    }

    pub fn free(&self) -> u32 {
        self.free
    }
}

/// Podsistem: novac na kartici kupca.
pub struct Card {
    balance: u32,
}

impl Card {
    pub fn new(balance: u32) -> Card {
        Card { balance }
    }

    pub fn charge(&mut self, dinars: u32) -> bool {
        if dinars > self.balance {
            return false;
        }
        self.balance -= dinars;
        true
    }

    pub fn balance(&self) -> u32 {
        self.balance
    }
}

/// Podsistem: poslati paketi, po broju komada.
#[derive(Default)]
pub struct Shipping {
    sent: Vec<u32>,
}

impl Shipping {
    pub fn send(&mut self, pieces: u32) {
        self.sent.push(pieces);
    }

    pub fn sent(&self) -> u32 {
        self.sent.iter().sum()
    }
}

#[derive(Debug, PartialEq)]
pub enum OrderError {
    NoStock,
    NoMoney,
}

/// Facade: drži podsisteme i zna kojim redom se zovu. Polja nisu
/// `pub`, pa spolja nema drugog puta do njih.
pub struct Store {
    stock: Stock,
    card: Card,
    shipping: Shipping,
}

impl Store {
    pub fn new(stock: Stock, card: Card) -> Store {
        Store {
            stock,
            card,
            shipping: Shipping::default(),
        }
    }

    /// Jedan poziv za celu porudžbinu: ili prođe sve, ili ništa.
    pub fn order(&mut self, pieces: u32) -> Result<(), OrderError> {
        // Roba pre novca: odvajanje može da se vrati bez kupca.
        if !self.stock.reserve(pieces) {
            return Err(OrderError::NoStock);
        }
        if !self.card.charge(pieces * PRICE) {
            // Poništavanje stoji uz korak koji ga traži.
            self.stock.release(pieces);
            return Err(OrderError::NoMoney);
        }
        self.shipping.send(pieces);
        Ok(())
    }

    /// Stanje: slobodno na lageru, novac na kartici, poslato komada.
    pub fn status(&self) -> (u32, u32, u32) {
        (self.stock.free(), self.card.balance(), self.shipping.sent())
    }
}

/// Klijenti: i sajt i telefon imaju isti, jedini mogući poziv.
pub fn website(store: &mut Store, pieces: u32) -> bool {
    store.order(pieces).is_ok()
}

pub fn phone(store: &mut Store, pieces: u32) -> String {
    match store.order(pieces) {
        Ok(()) => format!("poslato komada: {pieces}"),
        Err(OrderError::NoStock) => "nema robe".to_string(),
        Err(OrderError::NoMoney) => "kartica je odbijena".to_string(),
    }
}
