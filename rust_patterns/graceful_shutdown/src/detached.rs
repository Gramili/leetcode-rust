use std::sync::mpsc::{self, Sender};
use std::thread;

/// Šalje pisma iz posebne niti, da pozivalac ne čeka.
pub struct Mailer {
    tx: Sender<String>,
}

impl Mailer {
    pub fn start<F>(mut deliver: F) -> Mailer
    where
        F: FnMut(String) + Send + 'static,
    {
        let (tx, rx) = mpsc::channel();
        // Ručka niti se ne čuva, pa je kasnije niko ne može sačekati.
        thread::spawn(move || {
            for letter in rx {
                deliver(letter);
            }
        });
        Mailer { tx }
    }

    /// Ostavi pismo u red. Ako niti više nema, pismo se vraća.
    pub fn send(&self, letter: &str) -> Result<(), String> {
        self.tx.send(letter.to_string()).map_err(|back| back.0)
    }
}
