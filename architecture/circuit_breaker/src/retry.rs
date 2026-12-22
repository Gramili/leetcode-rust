/// Toliko sekundi se čeka kurirska služba, pa se odustaje.
pub const TIMEOUT: u32 = 4;

/// Kurirska služba. Ne javlja se od `from` do `to`, bez `to`.
pub struct Courier {
    pub from: u32,
    pub to: u32,
}

impl Courier {
    /// Pita za cenu dostave. Poziv troši vreme, pa pomera sat.
    pub fn quote(&self, now: &mut u32) -> Option<u32> {
        if (self.from..self.to).contains(now) {
            *now += TIMEOUT;
            return None;
        }
        *now += 1;
        Some(350)
    }
}

/// Porudžbina: kad je kupac dobio odgovor, i da li sa cenom.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Served {
    pub done: u32,
    pub priced: bool,
}

/// Prvi poziv i još jedan, ako prvi ne uspe.
pub const ATTEMPTS: u32 = 2;

/// Isti radnik, ali posle neuspeha odmah pokušava još jednom.
pub fn serve(arrivals: &[u32], courier: &Courier) -> Vec<Served> {
    let mut now = 0;
    let mut served = Vec::new();
    for &at in arrivals {
        now = now.max(at);
        // `any` staje na prvom uspehu, pa zdrav servis dobija 1 poziv.
        let mut ask = || courier.quote(&mut now).is_some();
        let priced = (0..ATTEMPTS).any(|_| ask());
        served.push(Served { done: now, priced });
    }
    served
}
