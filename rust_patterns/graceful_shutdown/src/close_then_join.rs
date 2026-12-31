use std::sync::mpsc::{self, Sender};
use std::thread::{self, JoinHandle};

/// Šalje pisma iz posebne niti, da pozivalac ne čeka.
pub struct Mailer {
    tx: Sender<String>,
    worker: JoinHandle<usize>,
}

impl Mailer {
    pub fn start<F>(mut deliver: F) -> Mailer
    where
        F: FnMut(String) + Send + 'static,
    {
        let (tx, rx) = mpsc::channel();
        let worker = thread::spawn(move || {
            let mut sent = 0;
            // I pisma poslata pre zatvaranja još uvek stižu, redom.
            for letter in rx {
                deliver(letter);
                sent += 1;
            }
            sent
        });
        Mailer { tx, worker }
    }

    /// Ostavi pismo u red. Ako niti više nema, pismo se vraća.
    pub fn send(&self, letter: &str) -> Result<(), String> {
        self.tx.send(letter.to_string()).map_err(|back| back.0)
    }

    /// Zatvori red, sačekaj sva pisma i vrati koliko ih je poslato.
    /// Greška znači da je nit pukla.
    pub fn finish(self) -> thread::Result<usize> {
        // Prvo kraj reda, pa čekanje. Obrnuto se nikad ne bi završilo.
        drop(self.tx);
        self.worker.join()
    }
}
