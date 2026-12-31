use std::collections::BTreeSet;

pub mod auth {
    use std::collections::BTreeSet;
    use std::marker::PhantomData;

    /// Dokaz da je provera prošla. Važi dok niko ne menja `Access`.
    pub struct AdminToken<'a> {
        _access: PhantomData<&'a Access>,
    }

    pub struct Access {
        admins: BTreeSet<&'static str>,
    }

    impl Access {
        pub fn new(admins: BTreeSet<&'static str>) -> Access {
            Access { admins }
        }

        /// Dokaz računa kao pozajmica iz `self`.
        pub fn admin(&self, user: &str) -> Option<AdminToken<'_>> {
            let is_admin = self.admins.contains(user);
            is_admin.then_some(AdminToken {
                _access: PhantomData,
            })
        }

        /// Traži `&mut self`, pa tada nijedan dokaz ne sme da postoji.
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
    pub fn delete(&mut self, _: &AdminToken<'_>, id: u32) {
        self.all.remove(&id);
    }

    pub fn purge(&mut self, _: &AdminToken<'_>) {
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
    let mut refused = 0;
    for event in events {
        // Dokaz se traži za svaki zahtev i nestaje sa njim.
        match event {
            Event::Delete(user, id) => match access.admin(user) {
                Some(token) => accounts.delete(&token, *id),
                None => refused += 1,
            },
            Event::Purge(user) => match access.admin(user) {
                Some(token) => accounts.purge(&token),
                None => refused += 1,
            },
            Event::Revoke(user) => access.revoke(user),
        }
    }
    refused
}
