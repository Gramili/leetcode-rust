//! Dostava: dispečer deli pakete kuririma. Kad kurir otkaže, pakete preuzimaju
//! drugi, a nijedan kurir ne zna koliko posla imaju ostali.

/// Colleague: vozi ono što mu je dodeljeno.
struct Courier {
    name: &'static str,
    active: bool,
    parcels: Vec<u32>,
}

/// Mediator: vidi opterećenje svih, pa samo on može da ga uravnoteži.
struct Dispatcher {
    couriers: Vec<Courier>,
    /// Paketi za koje trenutno nema nikoga.
    waiting: Vec<u32>,
}

impl Dispatcher {
    fn assign(&mut self, parcel: u32) {
        let free = self.couriers.iter_mut().filter(|c| c.active);
        // Pri istom broju `min_by_key` uzima prvog sa spiska.
        match free.min_by_key(|c| c.parcels.len()) {
            Some(courier) => courier.parcels.push(parcel),
            None => self.waiting.push(parcel),
        }
    }

    /// Kurir javlja samo „ne mogu dalje“. Ostalo je posao dispečera.
    fn on_leave(&mut self, name: &str) {
        let mut all = self.couriers.iter_mut();
        let Some(c) = all.find(|c| c.name == name) else {
            return;
        };
        c.active = false;
        // `take` isprazni kurira, pa nijedan paket nije na dva mesta.
        for parcel in std::mem::take(&mut c.parcels) {
            self.assign(parcel);
        }
    }

    fn show(&self) -> String {
        let one = |c: &Courier| format!("{} {:?}", c.name, c.parcels);
        let all: Vec<_> = self.couriers.iter().map(one).collect();
        format!("{}; čeka {:?}", all.join(", "), self.waiting)
    }
}

fn main() {
    let courier = |name| Courier {
        name,
        active: true,
        parcels: Vec::new(),
    };
    let mut dispatcher = Dispatcher {
        couriers: ["Ana", "Ivan", "Vera"].map(courier).into(),
        waiting: Vec::new(),
    };
    for parcel in 1..=5 {
        dispatcher.assign(parcel);
    }
    println!("{}", dispatcher.show());
    dispatcher.on_leave("Ana");
    println!("{}", dispatcher.show());
    dispatcher.on_leave("Vera");
    println!("{}", dispatcher.show());
    dispatcher.on_leave("Ivan");
    println!("{}", dispatcher.show());
}
