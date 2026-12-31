/// Događaj sam zna šta radi sa stanjem, pa ga niko ne pita za tip.
pub trait Event {
    fn apply(&self, stock: i32) -> i32;
}

/// Stigla roba, broj komada.
pub struct Received(pub i32);

/// Izdata roba, broj komada.
pub struct Shipped(pub i32);

/// Popis: koliko komada je zaista na polici. Dodato danas.
pub struct Counted(pub i32);

impl Event for Received {
    fn apply(&self, stock: i32) -> i32 {
        stock + self.0
    }
}

impl Event for Shipped {
    fn apply(&self, stock: i32) -> i32 {
        stock - self.0
    }
}

// Bez ovog bloka popis ne može ni da uđe u spisak.
impl Event for Counted {
    fn apply(&self, _stock: i32) -> i32 {
        self.0
    }
}

/// Stanje posle svih događaja. Nijedna vrsta se ovde ne pominje.
pub fn stock(events: &[Box<dyn Event>]) -> i32 {
    let mut stock = 0;
    for event in events {
        stock = event.apply(stock);
    }
    stock
}
