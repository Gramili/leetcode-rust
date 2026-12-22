/// Tačno jedno od četiri, ali bez podataka koji uz to idu.
#[derive(Default, Clone, Copy, PartialEq)]
pub enum Status {
    #[default]
    Empty,
    Loading,
    Loaded,
    Failed,
}

/// Status je jedan, a podaci i dalje stoje pored njega.
#[derive(Default)]
pub struct Screen {
    pub status: Status,
    pub orders: Option<u32>,
    pub error: Option<String>,
}

impl Screen {
    pub fn start(&mut self) {
        self.status = Status::Loading;
    }

    pub fn arrived(&mut self, orders: u32) {
        self.status = Status::Loaded;
        self.orders = Some(orders);
    }

    pub fn failed(&mut self, reason: &str) {
        self.status = Status::Failed;
        self.error = Some(reason.to_string());
    }

    pub fn panel(&self) -> String {
        match self.status {
            Status::Empty => "prazno".to_string(),
            Status::Loading => "učitava se".to_string(),
            // Tip ne zna da broj ovde postoji, pa se piše i rezerva.
            Status::Loaded => {
                format!("porudžbina: {}", self.orders.unwrap_or(0))
            }
            Status::Failed => {
                let reason = self.error.as_deref();
                format!("greška: {}", reason.unwrap_or("nepoznata"))
            }
        }
    }

    /// Ko zaboravi da pita za status, dobije broj od prošlog puta.
    pub fn badge(&self) -> String {
        self.orders.map_or("-".to_string(), |n| n.to_string())
    }
}
