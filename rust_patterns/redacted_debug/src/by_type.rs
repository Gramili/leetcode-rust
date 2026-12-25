use std::fmt;

/// Tekst koji ne sme u dnevnik. Polje je privatno za ovaj modul.
#[derive(Clone)]
pub struct Secret(String);

impl Secret {
    pub fn new(value: String) -> Self {
        Secret(value)
    }

    /// Jedini put do vrednosti; ime se lako nađe pretragom.
    pub fn expose(&self) -> &str {
        &self.0
    }
}

/// `Display` namerno ne postoji, pa `{}` ne može ni da se prevede.
impl fmt::Debug for Secret {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("Secret(***)")
    }
}

/// Podešavanja za vezu sa bazom, kako su pročitana pri pokretanju.
#[derive(Debug)]
pub struct Config {
    pub user: String,
    pub password: Secret,
    pub host: String,
}

/// Ono što se šalje serveru pri prijavi.
#[derive(Debug)]
pub struct Login {
    pub user: String,
    pub password: Secret,
}

impl Config {
    pub fn login(&self) -> Login {
        Login {
            user: self.user.clone(),
            password: self.password.clone(),
        }
    }

    /// Adresa sadrži lozinku, pa je i ona tajna.
    pub fn url(&self) -> Secret {
        let password = self.password.expose();
        Secret(format!("db://{}:{password}@{}", self.user, self.host))
    }
}

/// Serveru mora da stigne prava lozinka.
pub fn packet(login: &Login) -> String {
    format!("{} {}", login.user, login.password.expose())
}

/// Red u dnevniku za jedan događaj.
pub fn log_line(event: &str, config: &Config) -> String {
    match event {
        "start" => format!("start: {config:?}"),
        "prijava" => format!("prijava: {:?}", config.login()),
        _ => format!("adresa: {:?}", config.url()),
    }
}
