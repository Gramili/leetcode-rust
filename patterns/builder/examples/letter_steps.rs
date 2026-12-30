//! Pismo koje bez primaoca ne može ni da se pošalje: korak menja tip.

/// Stanje pre nego što je primalac poznat.
struct NoAddress;

/// Stanje posle: adresa je tu, i to ne kao `Option`.
struct Address(String);

/// Builder: `T` kaže da li primalac postoji.
struct Letter<T> {
    to: T,
    subject: String,
    copies: Vec<String>,
}

/// Počinje se uvek bez primaoca.
fn letter(subject: &str) -> Letter<NoAddress> {
    let (subject, copies) = (subject.to_string(), vec![]);
    Letter {
        to: NoAddress,
        subject,
        copies,
    }
}

impl Letter<NoAddress> {
    /// Uzme pismo jednog tipa i vrati pismo drugog tipa.
    fn to(self, address: &str) -> Letter<Address> {
        let to = Address(address.to_string());
        Letter {
            to,
            subject: self.subject,
            copies: self.copies,
        }
    }
}

/// Korak koji ne zavisi od primaoca postoji u oba stanja.
impl<T> Letter<T> {
    fn copy_to(mut self, address: &str) -> Self {
        self.copies.push(address.to_string());
        self
    }
}

/// `send` postoji samo kada postoji i adresa.
impl Letter<Address> {
    fn send(self) -> String {
        // Nema provere ni `unwrap`: tip već garantuje adresu.
        let all = 1 + self.copies.len();
        format!("{} -> {}, primalaca: {all}", self.subject, self.to.0)
    }
}

fn main() {
    // letter("Račun").send();          greška E0599: nema `send`
    // letter("Račun").to("a").to("b"); ni drugi primalac ne prolazi
    let draft = letter("Račun").copy_to("arhiva");
    let ready = draft.to("ana");
    println!("{}", ready.send());
    println!("{}", letter("Podsetnik").to("marko").send());
}
