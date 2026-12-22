use std::panic::{AssertUnwindSafe, catch_unwind};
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

/// Adresa aktera. Važi i pošto akter padne i krene ponovo.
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

/// Sandučić sa zadatim brojem mesta: adresa, i kraj koji ide nadzoru.
pub fn mailbox(capacity: usize) -> (Hall, Receiver<Reserve>) {
    let (inbox, messages) = mpsc::sync_channel(capacity);
    (Hall { inbox }, messages)
}

pub type Seats = Vec<Option<String>>;

/// Akter samo pozajmljuje i sedišta i sandučić. Oba ga nadžive.
fn serve(seats: &mut Seats, messages: &Receiver<Reserve>) {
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

/// Nadzor: pokreće aktera, a kad padne, pokreće ga ponovo.
/// Vraća sedišta i broj padova, kad niko više nema adresu.
pub fn supervise(count: usize, inbox: Receiver<Reserve>) -> (Seats, u32) {
    let mut seats = vec![None; count];
    let mut crashes = 0;
    loop {
        let life = || serve(&mut seats, &inbox);
        // Panika staje ovde. Poruka koja ju je izazvala je potrošena.
        match catch_unwind(AssertUnwindSafe(life)) {
            Ok(()) => return (seats, crashes),
            Err(_) => crashes += 1,
        }
    }
}
