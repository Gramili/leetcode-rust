/// Šta se desilo na kasi; iznosi su u dinarima.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Change {
    Bought(i32),
    Returned(i32),
    Spent(i32),
}

/// Kupac nema toliko bodova.
#[derive(Debug, PartialEq)]
pub struct NotEnough;

/// Nalog kupca: jedan red u tabeli, i u njemu jedan broj.
#[derive(Default)]
pub struct Account {
    pub points: i32,
}

impl Account {
    /// Izmeni broj. Promena posle toga ne ostaje nigde.
    pub fn apply(&mut self, change: Change) -> Result<(), NotEnough> {
        match change {
            // Jedan bod na svakih 100 dinara.
            Change::Bought(total) => self.points += total / 100,
            // Bodovi za vraćenu robu ostaju kupcu.
            Change::Returned(_) => {}
            Change::Spent(n) if n > self.points => return Err(NotEnough),
            Change::Spent(n) => self.points -= n,
        }
        Ok(())
    }
}
