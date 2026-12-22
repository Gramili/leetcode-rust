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

/// Novi program, za sada samo dostava. Računa još nema.
pub struct New {
    pub version: u32,
}

impl New {
    pub fn shipping(&self, total: u32) -> u32 {
        // Verzija 1 je po uputstvu, a 2 ispravljena posle razlike.
        let free = match self.version {
            1 => total > 5000,
            _ => total >= 5000,
        };
        if free { 0 } else { 350 }
    }
}

/// Čiji odgovor o dostavi ide kupcu. Drugi se samo poredi.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Answers {
    Old,
    New,
}

/// Jedini ulaz. Kupac ne zna koji program stoji iza njega.
pub struct Front {
    pub old: Old,
    pub new: New,
    pub answers: Answers,
    /// Koliko je odgovora zaredom bilo isto, i koliko ih treba.
    pub same: usize,
    pub needed: usize,
    /// Iznosi kod kojih se programi nisu složili.
    pub differences: Vec<u32>,
}

impl Front {
    pub fn sell(&mut self, total: u32) -> Receipt {
        let old = self.old.shipping(total);
        let new = self.new.shipping(total);
        // Bira se pre poređenja: kupac ne čeka presudu.
        let shipping = match self.answers {
            Answers::Old => old,
            Answers::New => new,
        };
        if old == new {
            self.same += 1;
            if self.same >= self.needed {
                self.answers = Answers::New;
            }
        } else {
            self.differences.push(total);
            self.same = 0;
            // Povratak na staro: jedna dodela, bez selidbe podataka.
            self.answers = Answers::Old;
        }
        Receipt {
            shipping,
            // Brojeve i dalje daje samo jedan program.
            invoice: self.old.invoice(),
        }
    }
}

/// Sve porudžbine redom, uz prelaz posle `needed` istih zaredom.
pub fn serve(orders: &[u32], needed: usize) -> Vec<Receipt> {
    let mut front = Front {
        old: Old { next: 101 },
        new: New { version: 1 },
        answers: Answers::Old,
        same: 0,
        needed,
        differences: Vec::new(),
    };
    let mut receipts = Vec::new();
    for &total in orders {
        receipts.push(front.sell(total));
        if !front.differences.is_empty() {
            // Razliku je neko pročitao i ispravio novi program.
            front.new.version = 2;
        }
    }
    receipts
}
