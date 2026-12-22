use std::sync::mpsc::{self, Receiver, Sender, SyncSender};

/// Poruka nosi i put kojim se vraća odgovor.
pub struct Reserve {
    pub seat: usize,
    pub name: String,
    pub reply: Sender<bool>,
}

/// Kraj na kom se čeka odgovor.
pub type Answer = Receiver<bool>;

/// Sandučić je pun: odgovor stiže odmah, a zahtev nije primljen.
#[derive(Debug, PartialEq)]
pub struct Busy;

/// Adresa aktera. Može da se umnoži; do sedišta kroz nju ne može.
#[derive(Clone)]
pub struct Hall {
    inbox: SyncSender<Reserve>,
}

impl Hall {
    /// Ostavi zahtev. Odgovor se kasnije čeka na vraćenom kraju.
    pub fn ask(&self, seat: usize, name: &str) -> Result<Answer, Busy> {
        let (reply, answer) = mpsc::channel();
        let name = name.to_string();
        let message = Reserve { seat, name, reply };
        self.inbox.try_send(message).map_err(|_| Busy)?;
        Ok(answer)
    }
}

/// Sandučić sa zadatim brojem mesta: adresa, i kraj koji ide akteru.
pub fn mailbox(capacity: usize) -> (Hall, Receiver<Reserve>) {
    let (inbox, messages) = mpsc::sync_channel(capacity);
    (Hall { inbox }, messages)
}

/// Telo aktera, za jednu nit. Sedišta su obična lokalna promenljiva.
pub fn run(count: usize, messages: Receiver<Reserve>) {
    let mut seats: Vec<Option<String>> = vec![None; count];
    // Sledeća poruka se uzima tek kad je prethodna gotova.
    for Reserve { seat, name, reply } in messages {
        let place = &mut seats[seat - 1];
        let free = place.is_none();
        if free {
            *place = Some(name);
        }
        // Ko je pitao možda više ne čeka. To akteru ne smeta.
        let _ = reply.send(free);
    }
}
