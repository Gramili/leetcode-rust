use std::any::Any;

/// Stigla roba, broj komada.
pub struct Received(pub i32);

/// Izdata roba, broj komada.
pub struct Shipped(pub i32);

/// Popis: koliko komada je zaista na polici. Dodato danas.
pub struct Counted(pub i32);

/// Stanje posle svih događaja. Pisano kad su vrste bile dve.
pub fn stock(events: &[Box<dyn Any>]) -> i32 {
    let mut stock = 0;
    for event in events {
        // Za svaku vrstu posebno pitanje: da li je to baš taj tip?
        if let Some(e) = event.downcast_ref::<Received>() {
            stock += e.0;
        } else if let Some(e) = event.downcast_ref::<Shipped>() {
            stock -= e.0;
        }
        // Ko nije prepoznat, ne menja ništa i nigde se ne javlja.
    }
    stock
}
