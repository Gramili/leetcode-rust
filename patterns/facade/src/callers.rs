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

/// Sve što prodavnica ima, dostupno svakome ko prodaje.
pub struct Shop {
    pub stock: Stock,
    pub card: Card,
    pub shipping: Shipping,
}

/// Sajt: redosled je dobar, ali kad kartica odbije, roba ostane
/// odvojena. Za nju više niko ne zna.
pub fn website(shop: &mut Shop, pieces: u32) -> bool {
    if !shop.stock.reserve(pieces) {
        return false;
    }
    if !shop.card.charge(pieces * PRICE) {
        return false;
    }
    shop.shipping.send(pieces);
    true
}

/// Telefon: radnik prvo naplati, pa tek onda pogleda lager.
pub fn phone(shop: &mut Shop, pieces: u32) -> bool {
    let paid = shop.card.charge(pieces * PRICE);
    // Ako robe nema, novac je već skinut.
    if paid && shop.stock.reserve(pieces) {
        shop.shipping.send(pieces);
        return true;
    }
    false
}
