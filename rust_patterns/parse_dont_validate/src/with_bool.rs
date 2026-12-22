/// Svesno prosta provera: tačno jedno @ i nešto sa obe strane.
pub fn is_valid(text: &str) -> bool {
    let Some((user, server)) = text.split_once('@') else {
        return false;
    };
    let second = server.contains('@');
    !user.is_empty() && !server.is_empty() && !second
}

/// Ono iza znaka @: tamo se šalje poruka.
fn server(address: &str) -> &str {
    let parts = address.split_once('@');
    // Pretpostavka napisana rečima, a ne tipom.
    parts.expect("adresa je proverena na ulazu").1
}

#[derive(Default)]
pub struct Contacts {
    addresses: Vec<String>,
}

impl Contacts {
    /// Prijava na sajtu. Vraća da li je adresa primljena.
    pub fn from_form(&mut self, typed: &str) -> bool {
        let ok = is_valid(typed);
        if ok {
            self.addresses.push(typed.to_string());
        }
        ok
    }

    /// Radnik podrške kuca adresu dok razgovara sa korisnikom.
    pub fn from_desk(&mut self, dictated: &str) -> bool {
        let ok = is_valid(dictated);
        if ok {
            self.addresses.push(dictated.to_string());
        }
        ok
    }

    /// Uvoz iz fajla, dodat kasnije. Proveru je trebalo prepisati.
    pub fn from_file(&mut self, line: &str) -> bool {
        self.addresses.push(line.to_string());
        true
    }

    /// Noćno slanje; `deliver` dobija server i celu adresu.
    pub fn send_all(&self, mut deliver: impl FnMut(&str, &str)) {
        for address in &self.addresses {
            deliver(server(address), address);
        }
    }
}
