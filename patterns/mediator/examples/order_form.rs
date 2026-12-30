//! Obrazac za porudžbinu: izmena jednog polja menja druga. Pravila koja ih
//! povezuju stoje u obrascu, a polja su obična i mogu svuda.

/// Colleague: polje za tekst. Ne zna zašto je sakriveno.
#[derive(Default)]
struct Input {
    text: String,
    visible: bool,
}

/// Colleague: dugme. Ne zna šta mu nedostaje da bi bilo uključeno.
#[derive(Default)]
struct Button {
    enabled: bool,
}

/// Šta se dogodilo na ekranu.
enum Event {
    Company(bool),
    Email(&'static str),
    TaxId(&'static str),
}

/// Mediator: jedini zna da firma traži PIB, a slanje sve popunjeno.
#[derive(Default)]
struct Form {
    company: bool,
    email: Input,
    tax_id: Input,
    submit: Button,
}

impl Form {
    fn notify(&mut self, event: Event) {
        match event {
            Event::Company(on) => self.company = on,
            Event::Email(text) => self.email.text = text.to_string(),
            Event::TaxId(text) => self.tax_id.text = text.to_string(),
        }
        self.refresh();
    }

    /// Sve izvedeno se računa iznova, pa redosled događaja nije bitan.
    fn refresh(&mut self) {
        self.email.visible = true;
        self.tax_id.visible = self.company;
        let email_ok = self.email.text.contains('@');
        // Sakriveno polje ne sme da spreči slanje.
        let tax_ok = !self.tax_id.visible || self.tax_id.text.len() == 9;
        self.submit.enabled = email_ok && tax_ok;
    }

    fn show(&self) -> String {
        let shown = |i: &Input| if i.visible { "da" } else { "ne" };
        let send = if self.submit.enabled {
            "može"
        } else {
            "ne može"
        };
        format!("PIB polje: {}, slanje: {send}", shown(&self.tax_id))
    }
}

fn main() {
    let mut form = Form::default();
    form.notify(Event::Email("ana@primer.rs"));
    println!("mejl       | {}", form.show());
    form.notify(Event::Company(true));
    println!("firma      | {}", form.show());
    form.notify(Event::TaxId("123456789"));
    println!("PIB        | {}", form.show());
    form.notify(Event::TaxId("123"));
    println!("kratak PIB | {}", form.show());
    form.notify(Event::Company(false));
    println!("bez firme  | {}", form.show());
}
