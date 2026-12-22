/// Šta kupac dobije: cena dostave i broj računa.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Receipt {
    pub shipping: u32,
    pub invoice: u32,
}

/// Stari program: radi godinama, a pravila postoje samo u kodu.
pub struct Old {
    pub next: u32,
}

impl Old {
    /// Cena dostave. Tačno 5000 je već besplatno.
    pub fn shipping(&self, total: u32) -> u32 {
        if total >= 5000 { 0 } else { 350 }
    }

    /// Sledeći broj računa. Ovo upisuje, a ne samo računa.
    pub fn invoice(&mut self) -> u32 {
        self.next += 1;
        self.next - 1
    }
}

/// Novi program, po uputstvu: „preko 5000 dostava je besplatna“.
pub struct New {
    pub next: u32,
}

impl New {
    pub fn shipping(&self, total: u32) -> u32 {
        if total > 5000 { 0 } else { 350 }
    }

    pub fn invoice(&mut self) -> u32 {
        self.next += 1;
        self.next - 1
    }
}

/// Prvih `after` porudžbina radi stari program, a sve posle novi.
pub fn serve(orders: &[u32], after: usize) -> Vec<Receipt> {
    let mut old = Old { next: 101 };
    let mut new = New { next: 0 };
    let mut receipts = Vec::new();
    for (i, &total) in orders.iter().enumerate() {
        if i == after {
            // Noć prelaska: podaci se prepišu, stari se ugasi.
            new.next = old.next;
        }
        receipts.push(if i < after {
            Receipt {
                shipping: old.shipping(total),
                invoice: old.invoice(),
            }
        } else {
            Receipt {
                shipping: new.shipping(total),
                invoice: new.invoice(),
            }
        });
    }
    receipts
}
