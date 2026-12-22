use std::collections::VecDeque;
use std::sync::mpsc::{Sender, channel};

/// Sve što avion sme da kaže kuli. Broj je mesto aviona u spisku.
pub enum Message {
    Request(usize),
    Done(usize),
}

/// Colleague: ima samo kraj kanala u koji govori.
pub struct Plane {
    id: usize,
    tower: Sender<Message>,
}

impl Plane {
    pub fn request(&self) {
        // Greška znači da kule više nema; tada nema ni ko da odgovori.
        let _ = self.tower.send(Message::Request(self.id));
    }

    pub fn done(&self) {
        let _ = self.tower.send(Message::Done(self.id));
    }
}

/// Mediator: vlasnik celog stanja. Nema ni `Rc` ni `RefCell`.
#[derive(Default)]
pub struct Tower {
    pub runway: Option<usize>,
    pub queue: VecDeque<usize>,
}

impl Tower {
    /// Jedna poruka, jedna izmena. Pravilo se čita na jednom mestu.
    pub fn handle(&mut self, message: Message) {
        match message {
            Message::Request(id) if self.runway.is_none() => {
                self.runway = Some(id);
            }
            Message::Request(id) => {
                // Ponovljen zahtev ne dobija drugo mesto u redu.
                let known = self.runway == Some(id);
                if !known && !self.queue.contains(&id) {
                    self.queue.push_back(id);
                }
            }
            Message::Done(id) if self.runway == Some(id) => {
                // Prazan red daje `None`, a to je slobodna pista.
                self.runway = self.queue.pop_front();
            }
            Message::Done(_) => {}
        }
    }
}

/// Događaji su „ime traži“ i „ime gotov“.
pub fn run(names: &[&str], events: &[&str]) -> String {
    let (sender, inbox) = channel();
    let plane = |id| Plane {
        id,
        tower: sender.clone(),
    };
    let planes: Vec<Plane> = (0..names.len()).map(plane).collect();
    for event in events {
        let (name, what) = event.split_once(' ').unwrap_or((event, ""));
        let Some(id) = names.iter().position(|n| *n == name) else {
            continue;
        };
        match what {
            "traži" => planes[id].request(),
            "gotov" => planes[id].done(),
            _ => {}
        }
    }
    // Kanal se zatvara tek kad nestanu svi koji umeju da šalju.
    drop(planes);
    drop(sender);

    let mut tower = Tower::default();
    let mut most = 0;
    for message in inbox {
        tower.handle(message);
        most = most.max(usize::from(tower.runway.is_some()));
    }
    let landing = tower.runway.map_or("", |id| names[id]);
    // Ispis je po redosledu dolaska aviona, kao kod ostalih rešenja.
    let mut ids: Vec<usize> = tower.queue.into();
    ids.sort_unstable();
    let waiting: Vec<&str> = ids.iter().map(|&id| names[id]).collect();
    let waiting = waiting.join(" i ");
    format!("pista: {landing}; čeka: {waiting}; najviše {most}")
}
