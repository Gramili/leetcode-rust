use std::sync::Mutex;

/// Radionica sa ograničenim brojem mesta.
pub struct Workshop {
    places: usize,
    names: Mutex<Vec<String>>,
}

/// Mesta više nema.
#[derive(Debug, PartialEq)]
pub struct Full;

impl Workshop {
    pub fn new(places: usize, names: Vec<String>) -> Self {
        let names = Mutex::new(names);
        Workshop { places, names }
    }

    /// Jedini način da se neko upiše. Vraća redni broj prijave.
    pub fn sign_up(&self, name: &str) -> Result<usize, Full> {
        // Čuvar ima ime, pa brava traje do kraja metode.
        let mut names = self.names.lock().unwrap();
        if names.len() >= self.places {
            return Err(Full);
        }
        // Uslov i dalje važi: niko nije mogao da uđe između.
        names.push(name.to_string());
        Ok(names.len())
    }

    /// Kopija za prikaz. Za odluku o upisu se ne koristi.
    pub fn names(&self) -> Vec<String> {
        self.names.lock().unwrap().clone()
    }
}
