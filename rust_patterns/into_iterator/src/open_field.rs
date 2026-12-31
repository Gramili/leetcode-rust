/// Paket: ime primaoca, težina u kilogramima i cena dostave.
pub struct Parcel {
    pub name: String,
    pub weight: usize,
    pub fee: u32,
}

/// Kombi sa pregradama. Isporučen paket ostavi praznu pregradu, da
/// ostali ne bi menjali mesto.
pub struct Van {
    pub slots: Vec<Option<Parcel>>,
}

/// Prosečna težina i računi: ko je iznad proseka, plaća 50 više.
pub fn finish(mut van: Van) -> (usize, Vec<(String, u32)>) {
    let mut total = 0;
    for parcel in van.slots.iter().flatten() {
        total += parcel.weight;
    }
    // Broj pregrada, a ne paketa: i prazne su ušle u prosek.
    let count = van.slots.len();
    let average = total.checked_div(count).unwrap_or(0);

    for parcel in van.slots.iter_mut().flatten() {
        if parcel.weight > average {
            parcel.fee += 50;
        }
    }

    let mut bills = Vec::new();
    for parcel in van.slots.into_iter().flatten() {
        bills.push((parcel.name, parcel.fee));
    }
    (average, bills)
}
