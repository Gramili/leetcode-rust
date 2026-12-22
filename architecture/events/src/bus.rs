/// Pošta nije dostupna.
#[derive(Debug, PartialEq)]
pub struct Down;

/// Uspelo, ili pošta nije dostupna.
pub type Outcome = Result<(), Down>;

/// Plaćena porudžbina: redni broj i iznos.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Paid {
    pub id: usize,
    pub total: u32,
}

/// Pošta koja jednom zakaže, kod porudžbine `fails_at`.
#[derive(Default)]
pub struct Mail {
    pub fails_at: Option<usize>,
    pub receipts: Vec<usize>,
}

impl Mail {
    pub fn send(&mut self, id: usize) -> Outcome {
        if self.fails_at == Some(id) {
            // Sledeći pokušaj će uspeti.
            self.fails_at = None;
            return Err(Down);
        }
        self.receipts.push(id);
        Ok(())
    }
}

type Handler<'a> = Box<dyn FnMut(&Paid) -> Outcome + 'a>;

/// Sabirnica: spisak prijavljenih, koje naplata ne poznaje.
#[derive(Default)]
pub struct Bus<'a> {
    handlers: Vec<Handler<'a>>,
    pub errors: usize,
}

impl<'a> Bus<'a> {
    pub fn subscribe(&mut self, handler: impl FnMut(&Paid) -> Outcome + 'a) {
        self.handlers.push(Box::new(handler));
    }

    /// Javi svima redom. Neuspeh jednog ne zaustavlja ostale.
    pub fn publish(&mut self, event: &Paid) {
        for handler in &mut self.handlers {
            if handler(event).is_err() {
                // Zna se da je neko propustio, ali događaj je prošao.
                self.errors += 1;
            }
        }
    }
}

/// Naplata objavi šta se desilo i ne čeka ničiji odgovor.
pub fn pay(order: Paid, paid: &mut usize, bus: &mut Bus) {
    *paid += 1;
    bus.publish(&order);
}
