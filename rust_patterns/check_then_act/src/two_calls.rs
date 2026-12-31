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

    /// Tačno u trenutku kad je izračunato.
    pub fn has_room(&self) -> bool {
        self.names.lock().unwrap().len() < self.places
    }

    /// Veruje da je neko pre toga proverio.
    pub fn add(&self, name: &str) {
        self.names.lock().unwrap().push(name.to_string());
    }

    pub fn names(&self) -> Vec<String> {
        self.names.lock().unwrap().clone()
    }
}

/// Prijava jednog polaznika. `false` znači da mesta nema.
pub fn sign_up(workshop: &Workshop, name: &str) -> bool {
    if !workshop.has_room() {
        return false;
    }
    // Ovde nijedna brava nije zaključana.
    workshop.add(name);
    true
}
