use std::collections::HashMap;

/// Keš oko jedne funkcije. Za bazu, trait i upis ne zna.
pub struct Memo<F> {
    load: F,
    known: HashMap<u32, u32>,
}

impl<F: FnMut(u32) -> u32> Memo<F> {
    pub fn new(load: F) -> Memo<F> {
        let known = HashMap::new();
        Memo { load, known }
    }

    pub fn get(&mut self, key: u32) -> u32 {
        if let Some(&value) = self.known.get(&key) {
            return value;
        }
        // Sporo računanje dolazi spolja, kao zatvorenje.
        let value = (self.load)(key);
        self.known.insert(key, value);
        value
    }

    /// Ko promeni podatke, mora sam da pozove i ovo.
    pub fn forget(&mut self, key: u32) {
        self.known.remove(&key);
    }
}
