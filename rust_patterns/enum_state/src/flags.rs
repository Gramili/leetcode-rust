/// Ekran sa spiskom porudžbina: po jedno polje za sve što se pamti.
#[derive(Default)]
pub struct Screen {
    pub loading: bool,
    pub orders: Option<u32>,
    pub error: Option<String>,
}

impl Screen {
    pub fn start(&mut self) {
        self.loading = true;
    }

    /// Stigao je odgovor. Upisuje se ono što je novo.
    pub fn arrived(&mut self, orders: u32) {
        self.loading = false;
        self.orders = Some(orders);
    }

    pub fn failed(&mut self, reason: &str) {
        self.loading = false;
        self.error = Some(reason.to_string());
    }

    /// Redosled pitanja odlučuje šta se vidi kad je tačno više toga.
    pub fn panel(&self) -> String {
        if self.loading {
            "učitava se".to_string()
        } else if let Some(reason) = &self.error {
            format!("greška: {reason}")
        } else if let Some(orders) = self.orders {
            format!("porudžbina: {orders}")
        } else {
            "prazno".to_string()
        }
    }

    /// Broj u zaglavlju. Gleda samo svoje polje, ostala ne poznaje.
    pub fn badge(&self) -> String {
        self.orders.map_or("-".to_string(), |n| n.to_string())
    }
}
