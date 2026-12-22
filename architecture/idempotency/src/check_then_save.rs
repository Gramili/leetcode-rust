use std::collections::HashMap;
use std::sync::Mutex;

/// Zahtev za naplatu. Ključ smisli kupčev program, jednom po kupovini.
#[derive(Clone, Copy)]
pub struct Request {
    pub key: u32,
    pub amount: u32,
}

/// Baza: naplate, i uz svaki ključ broj računa koji je dobio.
#[derive(Default)]
pub struct Db {
    pub charges: Vec<u32>,
    pub seen: HashMap<u32, usize>,
}

/// Tri odvojena koraka nad bazom: provera, naplata, upis ključa.
/// `gap(n)` je mesto gde može da uskoči drugi zahtev.
pub fn pay(ask: Request, db: &Mutex<Db>, gap: impl Fn(u8)) -> usize {
    let known = db.lock().unwrap().seen.get(&ask.key).copied();
    if let Some(receipt) = known {
        // Isti ključ, isti odgovor, bez nove naplate.
        return receipt;
    }
    // Od ovog reda „nije viđen“ je samo sećanje na staro stanje.
    gap(1);
    let receipt = {
        let mut db = db.lock().unwrap();
        db.charges.push(ask.amount);
        db.charges.len()
    };
    // Naplaćeno je, a ključa još nema.
    gap(2);
    db.lock().unwrap().seen.insert(ask.key, receipt);
    receipt
}
