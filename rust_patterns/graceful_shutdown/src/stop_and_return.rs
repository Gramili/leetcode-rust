use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::{self, Sender};
use std::thread::{self, JoinHandle};

/// Šalje pisma iz posebne niti, da pozivalac ne čeka.
pub struct Mailer {
    tx: Sender<String>,
    worker: JoinHandle<Vec<String>>,
}

impl Mailer {
    /// Kad neko podigne `stop`, nit završi pismo koje je počela.
    pub fn start<F>(stop: Arc<AtomicBool>, mut deliver: F) -> Mailer
    where
        F: FnMut(String) + Send + 'static,
    {
        let (tx, rx) = mpsc::channel();
        let worker = thread::spawn(move || {
            let mut left = Vec::new();
            for letter in rx {
                // Provera je između pisama, nikad usred jednog.
                if stop.load(Ordering::Relaxed) {
                    left.push(letter);
                } else {
                    deliver(letter);
                }
            }
            left
        });
        Mailer { tx, worker }
    }

    /// Ostavi pismo u red. Ako niti više nema, pismo se vraća.
    pub fn send(&self, letter: &str) -> Result<(), String> {
        self.tx.send(letter.to_string()).map_err(|back| back.0)
    }

    /// Zatvori red i vrati pisma koja nisu poslata.
    pub fn finish(self) -> thread::Result<Vec<String>> {
        // Oznaka ne budi nit koja čeka pismo. Zatvaranje reda je budi.
        drop(self.tx);
        self.worker.join()
    }
}
