use std::collections::BTreeMap;
use std::sync::Mutex;

/// Mesto u sali: slobodno, ili nečije.
#[derive(Clone, Debug, PartialEq)]
pub enum Seat {
    Free,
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
    // Kopija izlazi, a čuvar nestaje na kraju ovog reda.
    let seat = hall.lock().unwrap().get(&number).cloned();
    if seat != Some(Seat::Free) {
        return Reply::Taken;
    }
    // Sala je otključana. Ono što piše u `seat` možda više ne važi.
    if !charge() {
        return Reply::Declined;
    }
    let sold = Seat::Sold(who.to_string());
    hall.lock().unwrap().insert(number, sold);
    Reply::Sold
}
