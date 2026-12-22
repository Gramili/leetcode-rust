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

/// Rezerviše redom, i staje na prvom neuspehu.
pub fn book(services: &mut [Service]) -> Result<(), Refused> {
    for service in services {
        // Upitnik izlazi odmah. Ono pre njega ostaje rezervisano.
        service.reserve()?;
    }
    Ok(())
}
