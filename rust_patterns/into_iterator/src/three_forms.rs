use std::iter::Flatten;
use std::{slice, vec};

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

    /// Isto što i `&van`, a zgodnije kad se odmah nastavlja lanac.
    pub fn iter(&self) -> Flatten<slice::Iter<'_, Option<Parcel>>> {
        self.slots.iter().flatten()
    }
}

/// Gledanje: `for parcel in &van` daje `&Parcel`.
impl<'a> IntoIterator for &'a Van {
    type Item = &'a Parcel;
    type IntoIter = Flatten<slice::Iter<'a, Option<Parcel>>>;

    fn into_iter(self) -> Self::IntoIter {
        self.iter()
    }
}

/// Izmena: `for parcel in &mut van` daje `&mut Parcel`.
impl<'a> IntoIterator for &'a mut Van {
    type Item = &'a mut Parcel;
    type IntoIter = Flatten<slice::IterMut<'a, Option<Parcel>>>;

    fn into_iter(self) -> Self::IntoIter {
        self.slots.iter_mut().flatten()
    }
}

/// Preuzimanje: `for parcel in van` daje sam `Parcel`.
impl IntoIterator for Van {
    type Item = Parcel;
    type IntoIter = Flatten<vec::IntoIter<Option<Parcel>>>;

    fn into_iter(self) -> Self::IntoIter {
        self.slots.into_iter().flatten()
    }
}

/// Prosečna težina i računi: ko je iznad proseka, plaća 50 više.
pub fn finish(mut van: Van) -> (usize, Vec<(String, u32)>) {
    let mut total = 0;
    for parcel in &van {
        total += parcel.weight;
    }
    let count = van.iter().count();
    let average = total.checked_div(count).unwrap_or(0);

    for parcel in &mut van {
        if parcel.weight > average {
            parcel.fee += 50;
        }
    }

    let mut bills = Vec::new();
    for parcel in van {
        // Paket je naš, pa ime prelazi u račun bez prepisivanja.
        bills.push((parcel.name, parcel.fee));
    }
    (average, bills)
}
