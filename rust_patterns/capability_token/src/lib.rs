//! Capability token: brisanje naloga sme samo administrator. Provera u
//! svakom zahtevu, dokaz koji se čuva, i dokaz vezan za spisak prava.
//!
//! Bez dokaza nema poziva:
//!
//! ```compile_fail,E0061
//! use pat_capability_token::tied_token::Accounts;
//! fn cleanup(accounts: &mut Accounts) {
//!     accounts.purge();
//! }
//! ```
//!
//! Dokaz van modula ne može da se sastavi, ni da se umnoži:
//!
//! ```compile_fail,E0451
//! use pat_capability_token::kept_token::auth::AdminToken;
//! let token = AdminToken { _private: () };
//! ```
//!
//! ```compile_fail,E0277
//! use pat_capability_token::kept_token::auth::AdminToken;
//! fn copy(token: &AdminToken) -> AdminToken { AdminToken::clone(token) }
//! ```
//!
//! Vezan dokaz ne može da preživi oduzimanje prava:
//!
//! ```compile_fail,E0502
//! use pat_capability_token::tied_token::{Accounts, auth::Access};
//! fn night(accounts: &mut Accounts, access: &mut Access) {
//!     if let Some(token) = access.admin("ana") {
//!         access.revoke("ana");
//!         accounts.delete(&token, 5);
//!     }
//! }
//! ```
//!
//! Ni spisak dokaza ne može da dočeka opoziv:
//!
//! ```compile_fail,E0502
//! use pat_capability_token::tied_token::{Accounts, auth::Access};
//! fn day(accounts: &mut Accounts, access: &mut Access) {
//!     let sessions = vec![access.admin("ana"), access.admin("mia")];
//!     access.revoke("ana");
//!     for token in sessions.iter().flatten() {
//!         accounts.purge(token);
//!     }
//! }
//! ```
//!
//! Isti red sa dokazom koji se čuva prolazi:
//!
//! ```
//! use pat_capability_token::kept_token::{Accounts, auth::Access};
//! fn night(accounts: &mut Accounts, access: &mut Access) {
//!     if let Some(token) = access.admin("ana") {
//!         access.revoke("ana");
//!         accounts.delete(&token, 5);
//!     }
//! }
//! ```

pub mod check_first;
pub mod kept_token;
pub mod tied_token;

#[cfg(test)]
mod tests {
    use super::{check_first, kept_token, tied_token};
    use std::collections::BTreeSet;

    /// Događaj za sva tri rešenja: vrsta, korisnik i broj naloga.
    type Row = (char, &'static str, u32);
    type Outcome = (Vec<u32>, usize);

    const ALL: [u32; 6] = [1, 2, 3, 4, 5, 6];
    const INACTIVE: [u32; 2] = [2, 4];

    macro_rules! solve {
        ($module:ident, $access:expr, $rows:expr) => {{
            use $module::{Accounts, Event, run};
            let mut accounts = Accounts {
                all: ALL.into(),
                inactive: INACTIVE.into(),
            };
            let events: Vec<Event> = $rows
                .iter()
                .map(|&(kind, user, id)| match kind {
                    'd' => Event::Delete(user, id),
                    'p' => Event::Purge(user),
                    _ => Event::Revoke(user),
                })
                .collect();
            let refused = run(&mut accounts, &mut $access, &events);
            (accounts.all.into_iter().collect::<Vec<u32>>(), refused)
        }};
    }

    fn all_three(admins: &[&'static str], rows: &[Row]) -> [Outcome; 3] {
        let set: BTreeSet<&'static str> = admins.iter().copied().collect();
        let mut kept = kept_token::auth::Access {
            admins: set.clone(),
        };
        [
            solve!(check_first, set.clone(), rows),
            solve!(kept_token, kept, rows),
            solve!(tied_token, tied_token::auth::Access::new(set), rows),
        ]
    }

    /// Šta treba da ispadne, napisano bez ijednog od tri rešenja.
    fn expected(admins: &[&'static str], rows: &[Row]) -> Outcome {
        let mut left = ALL.to_vec();
        let mut refused = 0;
        for (i, &(kind, user, id)) in rows.iter().enumerate() {
            let revoked = rows[..i].iter().any(|r| r.0 == 'r' && r.1 == user);
            let may = admins.contains(&user) && !revoked;
            match (kind, may) {
                ('r', _) => {}
                (_, false) => refused += 1,
                ('d', true) => left.retain(|x| *x != id),
                (_, true) => left.retain(|x| !INACTIVE.contains(x)),
            }
        }
        (left, refused)
    }

    #[test]
    fn page_example() {
        let rows = [
            ('d', "ana", 3),
            ('p', "ivo", 0),
            ('r', "ana", 0),
            ('d', "ana", 5),
        ];
        let [first, kept, tied] = all_three(&["ana"], &rows);
        // Ivo nije administrator, a naloga 2 i 4 više nema.
        assert_eq!(first, (vec![1, 5, 6], 1));
        // Ana je ostala bez prava, a dokaz joj je ostao.
        assert_eq!(kept, (vec![1, 2, 4, 6], 1));
        assert_eq!(tied, (vec![1, 2, 4, 5, 6], 2));
        assert_eq!(tied, expected(&["ana"], &rows));
    }

    /// Svi nizovi od četiri događaja: vezan dokaz je uvek tačan, a
    /// druga dva greše baš tamo gde stranica kaže.
    #[test]
    fn every_day_of_four_events() {
        let kinds: Vec<Row> = ["ana", "ivo"]
            .iter()
            .flat_map(|&u| [('d', u, 3), ('p', u, 0), ('r', u, 0)])
            .collect();
        let n = kinds.len();
        for code in 0..n.pow(4) {
            let rows: Vec<Row> = (0..4u32).map(|i| kinds[code / n.pow(i) % n]).collect();
            let want = expected(&["ana"], &rows);
            let [first, kept, tied] = all_three(&["ana"], &rows);
            assert_eq!(tied, want);
            if rows.iter().all(|r| r.0 != 'p') {
                assert_eq!(first, want);
            }
            if rows.iter().all(|r| r.0 != 'r') {
                assert_eq!(kept, want);
            }
        }
    }

    /// Dokaz ne zauzima mesto u memoriji.
    #[test]
    fn token_has_no_size() {
        assert_eq!(size_of::<kept_token::auth::AdminToken>(), 0);
        assert_eq!(size_of::<tied_token::auth::AdminToken>(), 0);
    }

    /// Granica obrasca: tip kaže „neko je proveren“, a ne ko i gde.
    /// Dokaz iz jednog spiska prava prolazi i uz tuđe naloge.
    #[test]
    fn token_does_not_say_whose() {
        let office = tied_token::auth::Access::new(["ana"].into());
        let mut other_office = tied_token::Accounts {
            all: ALL.into(),
            inactive: INACTIVE.into(),
        };
        let token = office.admin("ana").unwrap();
        other_office.delete(&token, 1);
        assert!(!other_office.all.contains(&1));
    }

    /// Slika iz „Dublje“: dokaz sa rokom. Vreme je običan broj.
    #[test]
    fn token_with_a_deadline() {
        struct AdminToken {
            until: u32,
        }
        fn delete(token: &AdminToken, now: u32) -> Result<(), &'static str> {
            if now < token.until {
                Ok(())
            } else {
                Err("isteklo")
            }
        }
        let token = AdminToken { until: 9 * 60 + 15 };
        assert!(delete(&token, 9 * 60 + 5).is_ok());
        // Pravo je oduzeto u 9:08, a dokaz to ne zna do 9:15.
        assert!(delete(&token, 9 * 60 + 12).is_ok());
        assert_eq!(delete(&token, 9 * 60 + 15), Err("isteklo"));
    }
}
