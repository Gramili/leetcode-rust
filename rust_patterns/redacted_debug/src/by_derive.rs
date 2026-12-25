/// Podešavanja za vezu sa bazom, kako su pročitana pri pokretanju.
#[derive(Debug)]
pub struct Config {
    pub user: String,
    pub password: String,
    pub host: String,
}

/// Ono što se šalje serveru pri prijavi.
#[derive(Debug)]
pub struct Login {
    pub user: String,
    pub password: String,
}

impl Config {
    pub fn login(&self) -> Login {
        Login {
            user: self.user.clone(),
            password: self.password.clone(),
        }
    }

    pub fn url(&self) -> String {
        format!("db://{}:{}@{}", self.user, self.password, self.host)
    }
}

/// Serveru mora da stigne prava lozinka.
pub fn packet(login: &Login) -> String {
    format!("{} {}", login.user, login.password)
}

/// Red u dnevniku za jedan događaj.
pub fn log_line(event: &str, config: &Config) -> String {
    match event {
        "start" => format!("start: {config:?}"),
        "prijava" => format!("prijava: {:?}", config.login()),
        _ => format!("adresa: {:?}", config.url()),
    }
}
