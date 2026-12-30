//! Prijava korisnika: fasada odlučuje i šta se napolje ne kaže.
use std::collections::HashMap;

/// Podsistem: poznati korisnici i heševi njihovih lozinki.
struct Accounts {
    hashes: HashMap<&'static str, u32>,
}

/// Podsistem: broj uzastopnih promašaja po imenu.
#[derive(Default)]
struct Attempts {
    failed: HashMap<String, u32>,
}

/// Podsistem: izdaje oznaku sesije.
struct Sessions {
    next: u32,
}

/// Nije prava zaštita: stoji umesto Argon2 ili bcrypt.
fn toy_hash(password: &str) -> u32 {
    password
        .bytes()
        .fold(7, |h, b| h * 31 % 9973 + u32::from(b))
}

impl Accounts {
    fn check(&self, name: &str, password: &str) -> bool {
        // Heš se računa i za nepoznato ime, da posao bude isti.
        let hash = toy_hash(password);
        self.hashes.get(name) == Some(&hash)
    }
}

impl Attempts {
    fn locked(&self, name: &str) -> bool {
        self.failed.get(name).is_some_and(|&n| n >= 2)
    }
    fn miss(&mut self, name: &str) {
        *self.failed.entry(name.to_string()).or_default() += 1;
    }
}

impl Sessions {
    fn open(&mut self) -> u32 {
        self.next += 1;
        self.next
    }
}

/// Spolja postoje samo dva razloga za odbijanje.
#[derive(Debug)]
enum Denied {
    WrongData,
    Locked,
}

/// Facade: jedan poziv, a red provera je unutra.
struct Login {
    accounts: Accounts,
    attempts: Attempts,
    sessions: Sessions,
}

impl Login {
    fn enter(&mut self, name: &str, password: &str) -> Result<u32, Denied> {
        // Zaključan nalog se odbija pre provere lozinke.
        if self.attempts.locked(name) {
            return Err(Denied::Locked);
        }
        if !self.accounts.check(name, password) {
            self.attempts.miss(name);
            return Err(Denied::WrongData);
        }
        // Uspeh briše ranije promašaje.
        self.attempts.failed.remove(name);
        Ok(self.sessions.open())
    }
}

fn main() {
    let hashes = HashMap::from([("ana", toy_hash("lipa"))]);
    let mut login = Login {
        accounts: Accounts { hashes },
        attempts: Attempts::default(),
        sessions: Sessions { next: 40 },
    };
    println!("{:?}", login.enter("ana", "lipa"));
    println!("{:?}", login.enter("niko", "lipa"));
    println!("{:?}", login.enter("ana", "bor"));
    println!("{:?}", login.enter("ana", "jela"));
    println!("{:?}", login.enter("ana", "lipa")); // sada je tačna
}
