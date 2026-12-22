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

/// Dnevnik: naplaćene porudžbine, redom. Samo se dopisuje.
#[derive(Default)]
pub struct Log {
    pub events: Vec<Paid>,
}

/// Naplata samo upiše šta se desilo.
pub fn pay(order: Paid, log: &mut Log) {
    log.events.push(order);
}

/// Jedan čitalac dnevnika pamti dokle je stigao.
#[derive(Default)]
pub struct Reader {
    pub next: usize,
}

impl Reader {
    /// Obradi sve nove događaje, ili stani na prvom neuspelom.
    pub fn catch_up<F>(&mut self, log: &Log, mut handle: F)
    where
        F: FnMut(&Paid) -> Outcome,
    {
        while let Some(event) = log.events.get(self.next) {
            if handle(event).is_err() {
                // Mesto se ne pomera, pa isti događaj čeka sledeći krug.
                return;
            }
            self.next += 1;
        }
    }
}
