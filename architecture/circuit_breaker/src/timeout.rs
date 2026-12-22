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

/// Jedan radnik uzima porudžbine redom. `arrivals` su sekunde u
/// kojima stižu; vreme je broj, a ne pravi sat.
pub fn serve(arrivals: &[u32], courier: &Courier) -> Vec<Served> {
    let mut now = 0;
    let mut served = Vec::new();
    for &at in arrivals {
        // Radnik počinje kad je slobodan i kad je porudžbina stigla.
        now = now.max(at);
        // Svaka porudžbina iznova proverava ono što je prošla već zna.
        let priced = courier.quote(&mut now).is_some();
        served.push(Served { done: now, priced });
    }
    served
}
