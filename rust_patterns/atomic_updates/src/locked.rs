use std::sync::Mutex;

/// Broj i spisak moraju uvek da se slažu.
pub struct Trip {
    pub free: u32,
    pub groups: Vec<u32>,
}

/// Uzme `n` slobodnih mesta, ako ih ima toliko.
pub fn take(trip: &Mutex<Trip>, n: u32) -> bool {
    let mut trip = trip.lock().unwrap();
    if trip.free < n {
        return false;
    }
    // Oba polja se menjaju pod istom bravom.
    trip.free -= n;
    trip.groups.push(n);
    true
}
