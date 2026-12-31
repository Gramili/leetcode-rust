/// Paket: ime primaoca, težina u kilogramima i cena dostave.
pub struct Parcel {
    pub name: String,
    pub weight: usize,
    pub fee: u32,
}

/// Kombi sa pregradama. Polje je privatno: za prazne pregrade zna
/// samo ovaj fajl.
pub struct Van {
    slots: Vec<Option<Parcel>>,
}

impl Van {
    pub fn new(slots: Vec<Option<Parcel>>) -> Van {
        Van { slots }
    }

    /// Samo paketi, bez praznih pregrada.
    pub fn iter(&self) -> impl Iterator<Item = &Parcel> {
        self.slots.iter().flatten()
    }

    pub fn iter_mut(&mut self) -> impl Iterator<Item = &mut Parcel> {
        self.slots.iter_mut().flatten()
    }
}

/// Prosečna težina i računi: ko je iznad proseka, plaća 50 više.
pub fn finish(mut van: Van) -> (usize, Vec<(String, u32)>) {
    let mut total = 0;
    for parcel in van.iter() {
        total += parcel.weight;
    }
    let count = van.iter().count();
    let average = total.checked_div(count).unwrap_or(0);

    for parcel in van.iter_mut() {
        if parcel.weight > average {
            parcel.fee += 50;
        }
    }

    let mut bills = Vec::new();
    for parcel in van.iter() {
        // Paket je samo pozajmljen, pa ime mora da se prepiše.
        bills.push((parcel.name.clone(), parcel.fee));
    }
    (average, bills)
}
