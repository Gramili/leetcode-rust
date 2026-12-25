use std::collections::{HashMap, VecDeque};

/// Zašto poruka nije obrađena.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Reason {
    /// Tekst ne može da se pročita kao iznos.
    Unreadable,
    /// Poruka je u redu, ali baza trenutno ne prima upise.
    DbDown,
}

/// Porudžbina kako je stigla, i koliko puta obrada nije uspela.
#[derive(Clone, Debug, PartialEq)]
pub struct Message {
    pub id: u32,
    pub body: String,
    pub failed: u32,
}

/// Odložena poruka: ceo tekst, i razlog poslednjeg neuspeha.
#[derive(Clone, Debug, PartialEq)]
pub struct Dead {
    pub message: Message,
    pub reason: Reason,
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

/// Posle toliko neuspeha poruka se sklanja.
pub const MAX_ATTEMPTS: u32 = 3;

/// Čita iznos iz teksta. Nova verzija programa donosi novu funkciju.
pub type Read = fn(&str) -> Option<u32>;

/// Stara verzija: samo cifre.
pub fn digits(body: &str) -> Option<u32> {
    body.parse().ok()
}

/// Nova verzija: iza broja sme da stoji i valuta.
pub fn with_currency(body: &str) -> Option<u32> {
    digits(body.strip_suffix(" din").unwrap_or(body))
}

/// Čitalac sa dva reda: onim iz kog uzima, i onim za odložene.
pub struct Worker {
    pub queue: VecDeque<Message>,
    pub dead: Vec<Dead>,
    pub db: Db,
    pub read: Read,
}

impl Worker {
    fn handle(&mut self, message: &Message) -> Result<(), Reason> {
        let total = (self.read)(&message.body);
        self.db.save(message.id, total.ok_or(Reason::Unreadable)?)
    }

    /// Jedan pokušaj. Vraća `false` kad u redu nema ničega.
    pub fn step(&mut self) -> bool {
        let Some(mut message) = self.queue.pop_front() else {
            return false;
        };
        if let Err(reason) = self.handle(&message) {
            message.failed += 1;
            if message.failed < MAX_ATTEMPTS {
                // Još ima pokušaja: ostaje na čelu, pa kratak kvar
                // ne menja redosled.
                self.queue.push_front(message);
            } else {
                // Sklanja se cela, sa razlogom. Red ide dalje.
                self.dead.push(Dead { message, reason });
            }
        }
        true
    }

    /// Čovek je uklonio uzrok: odložene idu ponovo, od nule.
    pub fn replay(&mut self) {
        for Dead { mut message, .. } in self.dead.drain(..) {
            message.failed = 0;
            self.queue.push_back(message);
        }
    }
}
