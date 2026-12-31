/// Red sa ograničenim brojem mesta.
pub struct Queue<T> {
    pub items: Vec<T>,
    pub room: usize,
}

/// Nema mesta. Šta je bilo sa vrednošću, iz greške se ne vidi.
#[derive(Debug, PartialEq)]
pub struct Full;

impl<T> Queue<T> {
    pub fn push(&mut self, item: T) -> Result<(), Full> {
        if self.items.len() == self.room {
            // Izlaz iz funkcije pušta sve što ona poseduje, i `item`.
            return Err(Full);
        }
        self.items.push(item);
        Ok(())
    }
}

/// Šalje poslove u glavni red. Vraća koliko ih je propalo.
pub fn route<T>(main: &mut Queue<T>, jobs: Vec<T>) -> usize {
    let mut lost = 0;
    for job in jobs {
        // Rezervni red ne pomaže: ovde više nema šta da mu se da.
        if main.push(job).is_err() {
            lost += 1;
        }
    }
    lost
}
