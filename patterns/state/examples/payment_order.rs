//! Nalog za plaćanje: stanje je deo tipa, pa nepotpisan nalog ne može ni
//! da se pošalje. Zabranjena radnja je greška pri prevođenju.
use std::marker::PhantomData;

/// Stanja su prazni tipovi: postoje samo za prevodilac.
struct Draft;
struct Signed;
struct Sent;

/// Context: `S` kaže u kom je stanju, a u memoriji ne zauzima ništa.
struct Payment<S> {
    amount: u32,
    signer: String,
    state: PhantomData<S>,
}

impl<S> Payment<S> {
    /// Jedini prelaz: isti podaci, drugi tip. Nije `pub`.
    fn become_state<T>(self) -> Payment<T> {
        let Payment { amount, signer, .. } = self;
        Payment {
            amount,
            signer,
            state: PhantomData,
        }
    }
}

impl Payment<Draft> {
    fn new(amount: u32) -> Self {
        let signer = String::new();
        Payment {
            amount,
            signer,
            state: PhantomData,
        }
    }
    /// Iznos se menja samo dok nalog nije potpisan.
    fn change(&mut self, amount: u32) {
        self.amount = amount;
    }
    /// `self` bez `&`: nacrt posle potpisa više ne postoji.
    fn sign(mut self, signer: &str) -> Payment<Signed> {
        self.signer = signer.to_string();
        self.become_state()
    }
}

impl Payment<Signed> {
    fn send(self) -> Payment<Sent> {
        println!("banci: {} din, {}", self.amount, self.signer);
        self.become_state()
    }
    /// Povlačenje potpisa vraća nacrt, i potpis se briše.
    fn reopen(mut self) -> Payment<Draft> {
        self.signer.clear();
        self.become_state()
    }
}

impl Payment<Sent> {
    fn receipt(&self) -> String {
        format!("poslato {} din", self.amount)
    }
}

fn main() {
    let mut draft = Payment::new(5000);
    draft.change(5200);
    let signed = draft.sign("Ana");
    // `signed.change(1)` se ne prevodi: te metode ovde nema.
    println!("potpis: {}", signed.signer);

    let mut again = signed.reopen();
    println!("potpis posle povlačenja: {:?}", again.signer);
    again.change(4800);
    let sent = again.sign("Marko").send();
    println!("{}", sent.receipt());
    println!("bajtova za stanje: {}", std::mem::size_of_val(&sent.state));
}
