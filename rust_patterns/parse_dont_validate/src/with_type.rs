pub mod email {
    use std::fmt;

    /// Adresa koja je prošla `parse`. Polje je privatno za ovaj modul.
    #[derive(Clone, Debug, PartialEq)]
    pub struct Email(String);

    #[derive(Debug, PartialEq)]
    pub enum EmailError {
        MissingAt,
        EmptyUser,
        EmptyServer,
        ExtraAt,
    }

    impl Email {
        /// Jedini put od teksta do adrese. Provera je svesno prosta:
        /// tačno jedno @ i nešto sa obe strane.
        pub fn parse(text: &str) -> Result<Email, EmailError> {
            let parts = text.split_once('@');
            let (user, server) = parts.ok_or(EmailError::MissingAt)?;
            if user.is_empty() {
                return Err(EmailError::EmptyUser);
            }
            if server.is_empty() {
                return Err(EmailError::EmptyServer);
            }
            if server.contains('@') {
                return Err(EmailError::ExtraAt);
            }
            Ok(Email(text.to_string()))
        }

        pub fn as_str(&self) -> &str {
            &self.0
        }

        /// Ono iza znaka @. Nema `Option`: znak sigurno postoji.
        pub fn server(&self) -> &str {
            let parts = self.0.split_once('@');
            // Dokaz je nekoliko redova iznad, u istom modulu.
            parts.expect("parse propušta samo tekst sa @").1
        }
    }

    impl fmt::Display for EmailError {
        fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
            f.write_str(match self {
                EmailError::MissingAt => "nema @",
                EmailError::EmptyUser => "prazno ispred @",
                EmailError::EmptyServer => "prazno iza @",
                EmailError::ExtraAt => "više od jednog @",
            })
        }
    }

    impl std::error::Error for EmailError {}
}

use email::{Email, EmailError};

#[derive(Default)]
pub struct Contacts {
    addresses: Vec<Email>,
}

impl Contacts {
    /// Prijava na sajtu.
    pub fn from_form(&mut self, typed: &str) -> Result<(), EmailError> {
        self.addresses.push(Email::parse(typed)?);
        Ok(())
    }

    /// Radnik podrške kuca adresu dok razgovara sa korisnikom.
    pub fn from_desk(&mut self, dictated: &str) -> Result<(), EmailError> {
        self.addresses.push(Email::parse(dictated)?);
        Ok(())
    }

    /// Uvoz iz fajla. Bez `parse` nema šta da se upiše u spisak.
    pub fn from_file(&mut self, line: &str) -> Result<(), EmailError> {
        self.addresses.push(Email::parse(line)?);
        Ok(())
    }

    /// Noćno slanje. Nema provere, jer nema šta da se proveri.
    pub fn send_all(&self, mut deliver: impl FnMut(&str, &str)) {
        for address in &self.addresses {
            deliver(address.server(), address.as_str());
        }
    }
}
