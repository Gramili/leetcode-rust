use std::cell::Cell;
use std::rc::Rc;

pub const PRICE: u32 = 500;

/// Lager deli brojač sa potvrdama koje izdaje.
pub struct Stock {
    free: Rc<Cell<u32>>,
}

/// Potvrda da je roba odvojena. Pravi je samo `Stock::reserve`, jer
/// su polja privatna.
pub struct Reservation {
    pieces: u32,
    free: Rc<Cell<u32>>,
}

/// Potvrda da je plaćeno. Nastaje samo od potvrde o robi.
pub struct Paid {
    reservation: Reservation,
}

impl Stock {
    pub fn new(free: u32) -> Stock {
        Stock {
            free: Rc::new(Cell::new(free)),
        }
    }

    pub fn reserve(&self, pieces: u32) -> Option<Reservation> {
        // Nema dovoljno: potvrda se ne izdaje, i tu se staje.
        let rest = self.free.get().checked_sub(pieces)?;
        self.free.set(rest);
        let free = Rc::clone(&self.free);
        Some(Reservation { pieces, free })
    }

    pub fn free(&self) -> u32 {
        self.free.get()
    }
}

/// Bačena potvrda sama vraća robu. Ne može da se zaboravi.
impl Drop for Reservation {
    fn drop(&mut self) {
        self.free.set(self.free.get() + self.pieces);
    }
}

pub struct Card {
    pub balance: u32,
}

impl Card {
    /// Uzima potvrdu o robi; bez nje naplata ne može ni da se napiše.
    pub fn charge(&mut self, reservation: Reservation) -> Option<Paid> {
        let dinars = reservation.pieces * PRICE;
        // Kad novca nema, `?` izlazi, a potvrda se briše uz put.
        self.balance = self.balance.checked_sub(dinars)?;
        Some(Paid { reservation })
    }
}

#[derive(Default)]
pub struct Shipping {
    pub sent: u32,
}

impl Shipping {
    pub fn send(&mut self, paid: Paid) {
        let mut reservation = paid.reservation;
        self.sent += reservation.pieces;
        // Roba je otišla, pa brisanje potvrde nema šta da vrati.
        reservation.pieces = 0;
    }
}

pub struct Shop {
    pub stock: Stock,
    pub card: Card,
    pub shipping: Shipping,
}

/// Klijent i dalje sam zove podsisteme, ali samo jednim redom.
pub fn website(shop: &mut Shop, pieces: u32) -> bool {
    let Some(reservation) = shop.stock.reserve(pieces) else {
        return false;
    };
    let Some(paid) = shop.card.charge(reservation) else {
        return false;
    };
    shop.shipping.send(paid);
    true
}
