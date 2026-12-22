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
    // Čuvar brave ovde nema ime, pa se ne vidi dokle živi.
    match hall.lock().unwrap().get_mut(&number) {
        Some(seat) if *seat == Seat::Free => {
            // Banka odgovara, a sala je i dalje zaključana.
            if !charge() {
                return Reply::Declined;
            }
            *seat = Seat::Sold(who.to_string());
            Reply::Sold
        }
        _ => Reply::Taken,
    }
}
