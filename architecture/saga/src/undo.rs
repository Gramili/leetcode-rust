/// Servis je odbio, ili se nije javio.
#[derive(Debug, PartialEq)]
pub struct Refused;

/// Jedan tuđ servis: let, hotel, prevoz. Ima svoju bazu.
#[derive(Clone, Debug, Default)]
pub struct Service {
    /// Nema slobodnih mesta, pa rezervacija ne uspeva.
    pub full: bool,
    /// Toliko prvih pokušaja otkazivanja neće uspeti.
    pub broken: u32,
    pub booked: bool,
}

impl Service {
    /// Rezervacija važi odmah, i svi je vide.
    pub fn reserve(&mut self) -> Result<(), Refused> {
        if self.full {
            return Err(Refused);
        }
        self.booked = true;
        Ok(())
    }

    /// Otkazivanje je nov poziv, i on može da ne uspe.
    pub fn cancel(&mut self) -> Result<(), Refused> {
        if self.broken > 0 {
            self.broken -= 1;
            return Err(Refused);
        }
        self.booked = false;
        Ok(())
    }
}

/// Rezerviše redom, a na prvom neuspehu poništi urađeno.
pub fn book(services: &mut [Service]) -> Result<(), Refused> {
    for at in 0..services.len() {
        if services[at].reserve().is_err() {
            // Unazad: prvo se vraća ono što je poslednje uzeto.
            for done in services[..at].iter_mut().rev() {
                // Ishod se odbacuje, jer ovde nema šta s njim.
                let _ = done.cancel();
            }
            return Err(Refused);
        }
    }
    Ok(())
}
