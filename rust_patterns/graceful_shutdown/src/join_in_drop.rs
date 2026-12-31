use std::sync::mpsc::{self, Sender};
use std::thread::{self, JoinHandle};

/// Šalje pisma iz posebne niti, da pozivalac ne čeka.
pub struct Mailer {
    tx: Sender<String>,
    worker: Option<JoinHandle<()>>,
}

impl Mailer {
    pub fn start<F>(mut deliver: F) -> Mailer
    where
        F: FnMut(String) + Send + 'static,
    {
        let (tx, rx) = mpsc::channel();
        let worker = Some(thread::spawn(move || {
            // Petlja se završava tek kad nestanu svi pošiljaoci.
            for letter in rx {
                deliver(letter);
            }
        }));
        Mailer { tx, worker }
    }

    /// Ostavi pismo u red. Ako niti više nema, pismo se vraća.
    pub fn send(&self, letter: &str) -> Result<(), String> {
        self.tx.send(letter.to_string()).map_err(|back| back.0)
    }
}

impl Drop for Mailer {
    fn drop(&mut self) {
        // Polja se puštaju tek posle ovog tela, pa pošiljalac još živi.
        if let Some(worker) = self.worker.take() {
            let _ = worker.join();
        }
    }
}
