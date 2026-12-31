use std::sync::Mutex;

/// Radionica sa ograničenim brojem mesta.
pub struct Workshop {
    places: usize,
    names: Mutex<Vec<String>>,
}

impl Workshop {
    pub fn new(places: usize, names: Vec<String>) -> Self {
        let names = Mutex::new(names);
        Workshop { places, names }
    }

    pub fn add(&self, name: &str) {
        self.names.lock().unwrap().push(name.to_string());
    }

    /// Da li je upisano više nego što ima mesta.
    pub fn is_over(&self) -> bool {
        self.names.lock().unwrap().len() > self.places
    }

    pub fn remove(&self, name: &str) {
        self.names.lock().unwrap().retain(|n| n != name);
    }

    pub fn names(&self) -> Vec<String> {
        self.names.lock().unwrap().clone()
    }
}

/// Prijava jednog polaznika. `false` znači da mesta nema.
pub fn sign_up(workshop: &Workshop, name: &str) -> bool {
    // Prvo upis, pa provera da li ih je sada previše.
    workshop.add(name);
    if workshop.is_over() {
        // Višak se briše. Ali čiji je višak, brojanje ne kaže.
        workshop.remove(name);
        return false;
    }
    true
}
