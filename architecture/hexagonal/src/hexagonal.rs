// ---- jezgro: pravila prodaje i portovi koji im trebaju ----

/// Izlazni port: šta prodaja traži od lagera, njenim rečima.
pub trait Stock {
    fn available(&self) -> u32;
    fn take(&mut self, qty: u32);
}

/// Izlazni port: šta prodaja traži od onoga ko naplaćuje.
pub trait Payment {
    /// Vraća da li je naplata uspela.
    fn charge(&mut self, total: u64) -> bool;
}

/// Zašto do kupovine nije došlo. Bez reči o webu i bazi.
#[derive(Debug, PartialEq)]
pub enum Refusal {
    NotEnough { available: u32 },
    Declined,
}

pub struct Shop<S, P> {
    pub price: u32,
    pub stock: S,
    pub payment: P,
}

impl<S: Stock, P: Payment> Shop<S, P> {
    /// Ulazni port: jedini način da se nešto kupi, ma ko zvao.
    pub fn buy(&mut self, qty: u32) -> Result<u64, Refusal> {
        let available = self.stock.available();
        if qty == 0 || available < qty {
            return Err(Refusal::NotEnough { available });
        }
        let total = u64::from(qty) * u64::from(self.price);
        if !self.payment.charge(total) {
            return Err(Refusal::Declined);
        }
        // Roba se skida tek kad je novac stigao.
        self.stock.take(qty);
        Ok(total)
    }
}

// ---- adapteri sa desne strane: njih jezgro zove kroz port ----

/// Lager u memoriji. `SqlStock` bi imao iste dve metode.
pub struct MemoryStock(pub u32);

impl Stock for MemoryStock {
    fn available(&self) -> u32 {
        self.0
    }

    fn take(&mut self, qty: u32) {
        self.0 -= qty;
    }
}

/// Kartica sa stanjem; umesto nje može i veza ka pravoj banci.
pub struct Card {
    pub balance: u64,
}

impl Payment for Card {
    fn charge(&mut self, total: u64) -> bool {
        let enough = self.balance >= total;
        if enough {
            self.balance -= total;
        }
        enough
    }
}

// ---- adapteri sa leve strane: oni zovu jezgro ----

/// Web: tekst zahteva u broj, a ishod u HTTP odgovor.
pub fn web<S, P>(body: &str, shop: &mut Shop<S, P>) -> String
where
    S: Stock,
    P: Payment,
{
    let Ok(qty) = body.parse() else {
        return "400 neispravan broj".to_string();
    };
    match shop.buy(qty) {
        Ok(total) => format!("200 naplaćeno {total}"),
        Err(Refusal::NotEnough { available }) => {
            format!("409 na lageru: {available}")
        }
        Err(Refusal::Declined) => "402 kartica odbijena".to_string(),
    }
}

/// Kasa u radnji: isti ishod, drugi tekst. Pravila se ne ponavljaju.
pub fn till<S, P>(qty: u32, shop: &mut Shop<S, P>) -> String
where
    S: Stock,
    P: Payment,
{
    let sold = shop.buy(qty);
    sold.map_or_else(
        |_| "STORNO".to_string(),
        |total| format!("RAČUN {total} din"),
    )
}
