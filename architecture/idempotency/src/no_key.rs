use std::sync::Mutex;

/// Baza: iznosi svih naplata. Broj računa je redni broj naplate.
#[derive(Default)]
pub struct Db {
    pub charges: Vec<u32>,
}

/// Naplati i vrati broj računa. `gap(n)` je mesto gde može da uskoči
/// drugi zahtev; test ga baš tu pusti, da bi ishod bio ponovljiv.
pub fn pay(amount: u32, db: &Mutex<Db>, gap: impl Fn(u8)) -> usize {
    gap(1);
    let receipt = {
        let mut db = db.lock().unwrap();
        // Ništa u zahtevu ne kaže da je isti već stigao.
        db.charges.push(amount);
        db.charges.len()
    };
    gap(2);
    receipt
}
