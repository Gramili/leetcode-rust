use std::collections::BTreeMap;
use std::sync::Mutex;

/// Mesto u sali. Held: neko upravo plaća, još se ne zna ishod.
#[derive(Clone, Debug, PartialEq)]
pub enum Seat {
    Free,
    Held,
    Sold(String),
}

#[derive(Debug, PartialEq)]
pub enum Reply {
    Sold,
    Taken,
    Declined,
}

/// Broj mesta i njegovo stanje, zajedničko za sve kupce.
pub type Hall = Mutex<BTreeMap<u32, Seat>>;

/// Kupovina jednog mesta. `charge` pita banku i traje dugo.
pub fn buy<C>(hall: &Hall, number: u32, who: &str, charge: C) -> Reply
where
    C: FnOnce() -> bool,
{
    {
        let mut seats = hall.lock().unwrap();
        // Provera i zauzimanje su pod istom bravom.
        match seats.get_mut(&number) {
            Some(seat) if *seat == Seat::Free => *seat = Seat::Held,
            _ => return Reply::Taken,
        }
    }
    // Blok je zatvoren i čuvara nema. Mesto čuva Held, a ne brava.
    let paid = charge();
    let (after, reply) = if paid {
        (Seat::Sold(who.to_string()), Reply::Sold)
    } else {
        // Kartica je odbijena, pa mesto opet može da se kupi.
        (Seat::Free, Reply::Declined)
    };
    hall.lock().unwrap().insert(number, after);
    reply
}
