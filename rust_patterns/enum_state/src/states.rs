/// Četiri stanja, i uz svako samo podaci koji u njemu postoje.
#[derive(Default)]
pub enum Screen {
    #[default]
    Empty,
    Loading,
    Loaded {
        orders: u32,
    },
    Failed {
        reason: String,
    },
}

impl Screen {
    pub fn start(&mut self) {
        // Cela vrednost se menja, pa staro nema gde da ostane.
        *self = Screen::Loading;
    }

    pub fn arrived(&mut self, orders: u32) {
        *self = Screen::Loaded { orders };
    }

    pub fn failed(&mut self, reason: &str) {
        let reason = reason.to_string();
        *self = Screen::Failed { reason };
    }

    pub fn panel(&self) -> String {
        match self {
            Screen::Empty => "prazno".to_string(),
            Screen::Loading => "učitava se".to_string(),
            Screen::Loaded { orders } => format!("porudžbina: {orders}"),
            Screen::Failed { reason } => format!("greška: {reason}"),
        }
    }

    /// Do broja se stiže samo kroz stanje u kome on postoji.
    pub fn badge(&self) -> String {
        match self {
            Screen::Loaded { orders } => orders.to_string(),
            Screen::Empty | Screen::Loading => "-".to_string(),
            Screen::Failed { .. } => "-".to_string(),
        }
    }
}
