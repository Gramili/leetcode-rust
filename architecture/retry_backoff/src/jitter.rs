/// Rad koji server stigne da uradi u jednoj sekundi.
pub const WORK: u32 = 10;
/// Prijem zahteva: plaća se i za onaj koji će biti odbijen.
pub const RECEIVE: u32 = 1;
/// Obrada zahteva koji je prihvaćen.
pub const SERVE: u32 = 2;
/// Pokušaja po kupcu, računajući i prvi.
pub const ATTEMPTS: usize = 6;

/// Kupac: u kojim je sekundama slao, i da li je dobio odgovor.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Client {
    pub sent: Vec<u32>,
    pub served: bool,
}

/// Koliko od `asked` zahteva iz iste sekunde dobije odgovor.
pub fn serve(asked: u32) -> u32 {
    // Prvo se svi prime, a obrađuje se od onoga što ostane.
    let left = WORK.saturating_sub(asked * RECEIVE);
    asked.min(left / SERVE)
}

/// Granica pauze posle `failed` neuspeha: 2, 4, 8, pa stalno 8.
pub fn limit(failed: usize) -> u32 {
    2u32.saturating_pow(failed as u32).min(8)
}

/// Slučajni brojevi iz zadatog semena: isto seme, iste pauze.
pub struct Dice(pub u64);

impl Dice {
    /// Broj od 1 do `max`, svaki približno jednako često.
    pub fn roll(&mut self, max: u32) -> u32 {
        self.0 = self.0 * 48_271 % 2_147_483_647;
        1 + (self.0 % u64::from(max)) as u32
    }
}

/// Svi kupci šalju u sekundi 0, a server radi od sekunde `up`.
pub fn run(clients: usize, up: u32, seed: u64) -> Vec<Client> {
    let mut crowd = vec![Client::default(); clients];
    // Kad ko šalje sledeći put; `None` znači da više ne šalje.
    let mut next = vec![Some(0); clients];
    let mut dice = Dice(seed);
    while let Some(now) = next.iter().flatten().copied().min() {
        let asks = |i: &usize| next[*i] == Some(now);
        let asking: Vec<usize> = (0..clients).filter(asks).collect();
        let mut room = match now < up {
            true => 0,
            false => serve(asking.len() as u32),
        };
        for i in asking {
            let client = &mut crowd[i];
            client.sent.push(now);
            client.served = room > 0;
            room = room.saturating_sub(1);
            let failed = client.sent.len();
            // Uspeh ili potrošeni pokušaji: ovaj kupac je završio.
            let done = client.served || failed == ATTEMPTS;
            next[i] = (!done).then(|| now + dice.roll(limit(failed)));
        }
    }
    crowd
}
