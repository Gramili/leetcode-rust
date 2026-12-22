/// Server iz adrese, ili ništa kad adresa nije ispravna.
/// Svesno prosta provera: tačno jedno @ i nešto sa obe strane.
fn server(address: &str) -> Option<&str> {
    let (user, server) = address.split_once('@')?;
    let second = server.contains('@');
    let ok = !user.is_empty() && !server.is_empty() && !second;
    ok.then_some(server)
}

#[derive(Default)]
pub struct Contacts {
    addresses: Vec<String>,
}

impl Contacts {
    /// Svi ulazi zovu ovo. Niko ne odbija, jer proverava onaj ko čita.
    pub fn add(&mut self, text: &str) {
        self.addresses.push(text.to_string());
    }

    /// Noćno slanje. Vraća adrese koje su morale da se preskoče.
    pub fn send_all<F>(&self, mut deliver: F) -> Vec<&str>
    where
        F: FnMut(&str, &str),
    {
        let mut skipped = Vec::new();
        for address in &self.addresses {
            match server(address) {
                Some(server) => deliver(server, address),
                // Ko je adresu uneo i kada, ovde se više ne zna.
                None => skipped.push(address.as_str()),
            }
        }
        skipped
    }
}
