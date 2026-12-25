use std::collections::{HashMap, VecDeque};

/// Zašto poruka nije obrađena.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Reason {
    /// Tekst ne može da se pročita kao iznos.
    Unreadable,
    /// Poruka je u redu, ali baza trenutno ne prima upise.
    DbDown,
}

/// Porudžbina kako je stigla: broj i iznos kao tekst.
#[derive(Clone, Debug, PartialEq)]
pub struct Message {
    pub id: u32,
    pub body: String,
}

/// Baza računovodstva: broj porudžbine i njen iznos.
#[derive(Default)]
pub struct Db {
    pub paid: Vec<(u32, u32)>,
    /// Koliko puta još upis te poruke neće uspeti. Kvar je ulaz, da bi
    /// test mogao da ga ponovi.
    pub down: HashMap<u32, u32>,
}

impl Db {
    pub fn save(&mut self, id: u32, total: u32) -> Result<(), Reason> {
        match self.down.get_mut(&id) {
            Some(times) if *times > 0 => {
                *times -= 1;
                Err(Reason::DbDown)
            }
            _ => {
                self.paid.push((id, total));
                Ok(())
            }
        }
    }
}

/// Jedna poruka: pročitaj iznos, pa ga upiši.
fn handle(message: &Message, db: &mut Db) -> Result<(), Reason> {
    let total = message.body.parse();
    db.save(message.id, total.map_err(|_| Reason::Unreadable)?)
}

/// Čitalac: red iz kog uzima, i baza u koju upisuje.
#[derive(Default)]
pub struct Worker {
    pub queue: VecDeque<Message>,
    pub db: Db,
}

impl Worker {
    /// Jedan pokušaj. Vraća `false` kad u redu nema ničega.
    pub fn step(&mut self) -> bool {
        let Some(message) = self.queue.front() else {
            return false;
        };
        // Skida se tek kad uspe, pa se nijedna poruka ne izgubi.
        // Posle greške ostaje na čelu, i sledeći pokušaj je opet ona.
        if handle(message, &mut self.db).is_ok() {
            self.queue.pop_front();
        }
        true
    }
}
