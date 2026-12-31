use std::collections::{BTreeMap, BTreeSet};

pub mod auth {
    use std::collections::BTreeSet;

    /// Dokaz da je provera prošla. Polje je privatno, pa ga pravi
    /// samo ovaj modul.
    pub struct AdminToken {
        _private: (),
    }

    pub struct Access {
        pub admins: BTreeSet<&'static str>,
    }

    impl Access {
        /// Jedino mesto na kome dokaz nastaje.
        pub fn admin(&self, user: &str) -> Option<AdminToken> {
            let is_admin = self.admins.contains(user);
            is_admin.then_some(AdminToken { _private: () })
        }

        pub fn revoke(&mut self, user: &str) {
            self.admins.remove(user);
        }
    }
}

use auth::{Access, AdminToken};

/// Događaji redom kako stižu tokom dana.
pub enum Event {
    Delete(&'static str, u32),
    Purge(&'static str),
    Revoke(&'static str),
}

/// Nalozi, i oni među njima koji se dugo ne koriste.
pub struct Accounts {
    pub all: BTreeSet<u32>,
    pub inactive: BTreeSet<u32>,
}

impl Accounts {
    // Dokaz se ne čita. Dovoljno je što ga pozivalac ima.
    pub fn delete(&mut self, _: &AdminToken, id: u32) {
        self.all.remove(&id);
    }

    pub fn purge(&mut self, _: &AdminToken) {
        self.all.retain(|id| !self.inactive.contains(id));
    }
}

/// Sprovede događaje i vrati broj odbijenih zahteva.
pub fn run(
    accounts: &mut Accounts,
    // Prava se usput menjaju.
    access: &mut Access,
    events: &[Event],
) -> usize {
    // Provera jednom, pri prijavi; dokaz se čuva uz korisnika.
    let mut sessions = BTreeMap::new();
    for user in &access.admins {
        sessions.extend(access.admin(user).map(|token| (*user, token)));
    }
    let mut refused = 0;
    for event in events {
        match event {
            Event::Delete(user, id) => match sessions.get(user) {
                Some(token) => accounts.delete(token, *id),
                None => refused += 1,
            },
            Event::Purge(user) => match sessions.get(user) {
                Some(token) => accounts.purge(token),
                None => refused += 1,
            },
            Event::Revoke(user) => access.revoke(user),
        }
    }
    refused
}
