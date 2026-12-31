/// Red sa ograničenim brojem mesta.
pub struct Queue<T> {
    pub items: Vec<T>,
    pub room: usize,
}

#[derive(Debug, PartialEq)]
pub struct Full;

impl<T> Queue<T> {
    pub fn push(&mut self, item: T) -> Result<(), Full> {
        if self.items.len() == self.room {
            return Err(Full);
        }
        self.items.push(item);
        Ok(())
    }
}

/// Glavni red, pa rezervni. Vraća poslove koji nisu stali nigde.
pub fn route<T: Clone>(
    main: &mut Queue<T>,
    // Kad je glavni pun.
    backup: &mut Queue<T>,
    jobs: Vec<T>,
) -> Vec<T> {
    let mut left = Vec::new();
    for job in jobs {
        // Kopija ide unapred, dok se ishod još ne zna.
        if main.push(job.clone()).is_ok() {
            continue;
        }
        if backup.push(job.clone()).is_err() {
            left.push(job);
        }
    }
    left
}
