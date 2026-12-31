use std::collections::BTreeSet;

/// Događaji redom kako stižu tokom dana.
pub enum Event {
    /// Korisnik briše jedan nalog.
    Delete(&'static str, u32),
    /// Korisnik čisti sve neaktivne naloge.
    Purge(&'static str),
    /// Korisnik ostaje bez prava administratora.
    Revoke(&'static str),
}

/// Nalozi, i oni među njima koji se dugo ne koriste.
pub struct Accounts {
    pub all: BTreeSet<u32>,
    pub inactive: BTreeSet<u32>,
}

impl Accounts {
    pub fn delete(&mut self, id: u32) {
        self.all.remove(&id);
    }

    pub fn purge(&mut self) {
        self.all.retain(|id| !self.inactive.contains(id));
    }
}

/// Sprovede događaje i vrati broj odbijenih zahteva.
pub fn run(
    accounts: &mut Accounts,
    admins: &mut BTreeSet<&'static str>,
    events: &[Event],
) -> usize {
    let mut refused = 0;
    for event in events {
        match event {
            Event::Delete(user, id) => {
                // Prvo provera, pa brisanje.
                if admins.contains(user) {
                    accounts.delete(*id);
                } else {
                    refused += 1;
                }
            }
            // Dodato kasnije, za noćno održavanje.
            Event::Purge(_user) => accounts.purge(),
            Event::Revoke(user) => {
                admins.remove(user);
            }
        }
    }
    refused
}
