use std::cmp::Reverse;

/// Prijava kvara. Poredak se izvodi iz polja, od prvog ka poslednjem.
#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub struct Ticket {
    // Danas premešteno na vrh, „jer se naziv prvi čita“.
    pub name: String,
    // Hitnost od 1 do 5. Omotač okreće smer, pa 5 ide prvo.
    pub priority: Reverse<u8>,
    // Dan u mesecu kada je prijava otvorena.
    pub day: u8,
}

/// Ređa prijave po poretku koji nosi sam tip.
pub fn order(tickets: &mut [Ticket]) {
    tickets.sort();
}
