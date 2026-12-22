/// Porudžbina bez obrasca: stanje je skup nezavisnih zastavica.
#[derive(Default)]
pub struct Order {
    pub paid: bool,
    pub shipped: bool,
    // Otkazivanje je dodato kasnije, kao još jedna zastavica.
    pub canceled: bool,
    pub refused: usize,
}

impl Order {
    pub fn pay(&mut self) {
        if !self.paid {
            self.paid = true;
        } else {
            self.refused += 1;
        }
    }

    /// Uslov je napisan pre nego što je otkazivanje postojalo.
    pub fn ship(&mut self) {
        if self.paid && !self.shipped {
            self.shipped = true;
        } else {
            self.refused += 1;
        }
    }

    pub fn cancel(&mut self) {
        if !self.shipped && !self.canceled {
            self.canceled = true;
        } else {
            self.refused += 1;
        }
    }

    /// Naziv se pogađa iz zastavica, pa je i redosled grana pravilo.
    pub fn name(&self) -> &'static str {
        if self.shipped {
            "poslata"
        } else if self.canceled && self.paid {
            "otkazana uz povraćaj"
        } else if self.canceled {
            "otkazana"
        } else if self.paid {
            "plaćena"
        } else {
            "nova"
        }
    }
}

pub fn run(actions: &[&str]) -> String {
    let mut order = Order::default();
    for &action in actions {
        match action {
            "plati" => order.pay(),
            "pošalji" => order.ship(),
            "otkaži" => order.cancel(),
            _ => {}
        }
    }
    format!("{}, odbijeno: {}", order.name(), order.refused)
}
