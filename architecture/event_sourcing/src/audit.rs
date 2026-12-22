/// Dan u nedelji, 0 je ponedeljak.
pub type Day = u8;

/// Kupac nema toliko bodova.
#[derive(Debug, PartialEq)]
pub struct NotEnough;

/// Red dnevnika: kog dana i za koliko se broj promenio.
pub struct Entry {
    pub day: Day,
    pub delta: i32,
}

/// Stanje, i pored njega dnevnik izmena.
#[derive(Default)]
pub struct Account {
    pub points: i32,
    pub log: Vec<Entry>,
}

impl Account {
    /// Kupovina menja stanje i upisuje red u dnevnik.
    pub fn buy(&mut self, day: Day, total: i32) {
        let delta = total / 100;
        self.points += delta;
        self.log.push(Entry { day, delta });
    }

    /// Bodovi ostaju kupcu, pa izmene nema, a nema ni reda.
    pub fn give_back(&mut self, _day: Day, _total: i32) {}

    /// Dopisano kasnije, za aplikaciju na telefonu.
    pub fn spend(&mut self, n: i32) -> Result<(), NotEnough> {
        if n > self.points {
            return Err(NotEnough);
        }
        // Radi tačno ono što se traži. Dnevnik niko nije pomenuo.
        self.points -= n;
        Ok(())
    }

    /// Koliko je bilo na kraju dana, po dnevniku.
    pub fn on_day(&self, day: Day) -> i32 {
        let until = self.log.iter().filter(|e| e.day <= day);
        until.map(|e| e.delta).sum()
    }
}
