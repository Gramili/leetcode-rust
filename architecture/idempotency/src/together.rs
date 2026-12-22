use std::collections::HashMap;
use std::collections::hash_map::Entry;
use std::sync::Mutex;

/// Zahtev za naplatu. Ključ smisli kupčev program, jednom po kupovini.
#[derive(Clone, Copy)]
pub struct Request {
    pub key: u32,
    pub amount: u32,
}

/// Šta je prvi zahtev sa ovim ključem tražio i dobio.
pub struct Saved {
    pub amount: u32,
    pub receipt: usize,
}

#[derive(Default)]
pub struct Db {
    pub charges: Vec<u32>,
    pub seen: HashMap<u32, Saved>,
}

/// Isti ključ, a drugi iznos: greška u programu koji šalje.
#[derive(Debug, PartialEq)]
pub struct KeyReused;

/// Ključ i naplata u jednoj transakciji. Brava je drži do kraja
/// funkcije, pa drugi zahtev vidi ili sve ili ništa.
pub fn pay(ask: Request, db: &Mutex<Db>) -> Result<usize, KeyReused> {
    let mut tx = db.lock().unwrap();
    // Dva polja se pozajme odvojeno, pa oba smeju da se menjaju.
    let Db { charges, seen } = &mut *tx;
    match seen.entry(ask.key) {
        Entry::Occupied(old) => {
            // Već urađeno: vrati zapamćen odgovor, ako je isti zahtev.
            let old = old.get();
            let same = old.amount == ask.amount;
            same.then_some(old.receipt).ok_or(KeyReused)
        }
        Entry::Vacant(free) => {
            charges.push(ask.amount);
            let (amount, receipt) = (ask.amount, charges.len());
            free.insert(Saved { amount, receipt });
            Ok(receipt)
        }
    }
}
