/// Servis je odbio, ili se nije javio.
#[derive(Debug, PartialEq)]
pub struct Refused;

/// Jedan tuđ servis: let, hotel, prevoz. Ima svoju bazu.
#[derive(Clone, Debug, Default)]
pub struct Service {
    /// Nema slobodnih mesta, pa rezervacija ne uspeva.
    pub full: bool,
    /// Toliko prvih pokušaja otkazivanja neće uspeti.
    pub broken: u32,
    pub booked: bool,
}

impl Service {
    /// Rezervacija važi odmah, i svi je vide.
    pub fn reserve(&mut self) -> Result<(), Refused> {
        if self.full {
            return Err(Refused);
        }
        self.booked = true;
        Ok(())
    }

    /// Otkazivanje je nov poziv, i on može da ne uspe.
    pub fn cancel(&mut self) -> Result<(), Refused> {
        if self.broken > 0 {
            self.broken -= 1;
            return Err(Refused);
        }
        self.booked = false;
        Ok(())
    }
}

/// Posle toliko neuspelih otkazivanja zove se čovek.
pub const TRIES: u32 = 3;

/// Dokle je stigao jedan korak putovanja.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Step {
    Waiting,
    Booked,
    /// Otkazivanje je počelo, i toliko puta nije uspelo.
    Canceling {
        failed: u32,
    },
    Canceled,
    /// Program je odustao; rešava čovek.
    Stuck,
}

/// Zapis koordinatora. Čuva se posle svakog koraka.
#[derive(Clone, Debug, PartialEq)]
pub struct Saga {
    pub steps: Vec<Step>,
    /// Kad jednom krene unazad, napred se više ne ide.
    pub undoing: bool,
}

impl Saga {
    pub fn new(len: usize) -> Saga {
        let steps = vec![Step::Waiting; len];
        Saga {
            steps,
            undoing: false,
        }
    }

    /// Radi tačno jedan korak. `false` znači da posla više nema.
    pub fn advance(&mut self, services: &mut [Service]) -> bool {
        if self.undoing {
            return self.undo_one(services);
        }
        let mut steps = self.steps.iter();
        let Some(i) = steps.position(|s| *s == Step::Waiting) else {
            return false;
        };
        match services[i].reserve() {
            Ok(()) => self.steps[i] = Step::Booked,
            Err(Refused) => self.undoing = true,
        }
        true
    }

    fn undo_one(&mut self, services: &mut [Service]) -> bool {
        // Poslednji korak koji još stoji, pa zatim onaj pre njega.
        for i in (0..self.steps.len()).rev() {
            // Koji je ovo pokušaj otkazivanja: prvi, drugi, treći.
            let attempt = match self.steps[i] {
                Step::Booked => 1,
                Step::Canceling { failed } => failed + 1,
                _ => continue,
            };
            self.steps[i] = match services[i].cancel() {
                Ok(()) => Step::Canceled,
                Err(Refused) if attempt < TRIES => {
                    // Ostaje na redu, pa sledeći korak proba opet.
                    Step::Canceling { failed: attempt }
                }
                Err(Refused) => Step::Stuck,
            };
            return true;
        }
        false
    }
}
