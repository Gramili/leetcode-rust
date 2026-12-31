use std::fmt;

/// Red sa ograničenim brojem mesta.
pub struct Queue<T> {
    pub items: Vec<T>,
    pub room: usize,
}

/// Nema mesta. Unutra je vrednost koja nije primljena.
#[derive(PartialEq)]
pub struct Full<T>(pub T);

// Ručno, da ne bi tražilo `T: Debug` i da sadržaj ne ode u dnevnik.
impl<T> fmt::Debug for Full<T> {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.write_str("Full(..)")
    }
}

impl<T> fmt::Display for Full<T> {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.write_str("red je pun")
    }
}

impl<T> std::error::Error for Full<T> {}

impl<T> Queue<T> {
    pub fn push(&mut self, item: T) -> Result<(), Full<T>> {
        if self.items.len() == self.room {
            // Vlasništvo ide nazad, istim putem kao i razlog.
            return Err(Full(item));
        }
        self.items.push(item);
        Ok(())
    }
}

/// Glavni red, pa rezervni. Vraća poslove koji nisu stali nigde.
pub fn route<T>(
    main: &mut Queue<T>,
    // Kad je glavni pun.
    backup: &mut Queue<T>,
    jobs: Vec<T>,
) -> Vec<T> {
    let mut left = Vec::new();
    for job in jobs {
        // Obrazac u `let` izvadi posao iz greške, pod istim imenom.
        let Err(Full(job)) = main.push(job) else {
            continue;
        };
        if let Err(Full(job)) = backup.push(job) {
            left.push(job);
        }
    }
    left
}
