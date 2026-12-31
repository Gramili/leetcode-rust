/// Sve što može da se desi robi na polici, uz broj komada.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Event {
    Received(i32),
    Shipped(i32),
    // Popis: koliko komada je zaista na polici. Dodato danas.
    Counted(i32),
}

/// Stanje posle svih događaja.
pub fn stock(events: &[Event]) -> i32 {
    let mut stock = 0;
    for &event in events {
        // Bez grane `_`, pa svaka vrsta mora da dobije odgovor.
        stock = match event {
            Event::Received(n) => stock + n,
            Event::Shipped(n) => stock - n,
            // Popis ne dodaje i ne oduzima, nego kaže istinu.
            Event::Counted(n) => n,
        };
    }
    stock
}
