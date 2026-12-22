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

#[derive(Default)]
pub struct Shop {
    pub paid: usize,
    pub shipped: usize,
    pub mail: Mail,
    pub income: u32,
}

impl Shop {
    /// Naplata zove sve module, jedan po jedan.
    pub fn pay(&mut self, order: Paid) -> Outcome {
        self.paid += 1;
        self.shipped += 1;
        // Ako ovo ne uspe, red ispod se ne izvrši.
        self.mail.send(order.id)?;
        self.income += order.total;
        Ok(())
    }
}
