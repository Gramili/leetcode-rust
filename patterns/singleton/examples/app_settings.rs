//! Podešavanja programa: upišu se jednom, a posle ih svi samo čitaju.
use std::sync::OnceLock;

/// Singleton: polja se posle upisa ne menjaju.
#[derive(Debug)]
struct Settings {
    port: u16,
    folder: String,
}

/// Mesto za jedini primerak. Na početku je prazno.
static SETTINGS: OnceLock<Settings> = OnceLock::new();

impl Settings {
    /// Zove se iz `main`-a. Drugi poziv ne menja ništa i to prijavi.
    fn install(text: &str) -> Result<(), String> {
        let (port, folder) = text.split_once(' ').ok_or("fali folder")?;
        let port = port.parse().map_err(|_| "loš port")?;
        let folder = folder.to_string();
        // `set` vraća odbijenu vrednost ako je mesto već zauzeto.
        SETTINGS
            .set(Settings { port, folder })
            .map_err(|lost| format!("već upisano, odbijen {}", lost.port))
    }

    /// `None` dok `install` nije uspeo.
    fn get() -> Option<&'static Settings> {
        SETTINGS.get()
    }
}

/// Duboko u programu: niko joj nije predao podešavanja.
fn log_path() -> String {
    match Settings::get() {
        Some(s) => format!("{}/{}.log", s.folder, s.port),
        None => "podešavanja nisu učitana".to_string(),
    }
}

fn main() {
    println!("{}", log_path()); // prerano
    println!("{:?}", Settings::install("8080"));
    println!("{:?}", Settings::install("8080 /var/app"));
    println!("{}", log_path()); // na vreme
    println!("{:?}", Settings::install("9090 /tmp"));
    println!("{}", log_path()); // i posle odbijenog upisa
}
