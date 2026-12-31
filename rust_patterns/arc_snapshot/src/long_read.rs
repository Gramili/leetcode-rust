use std::sync::RwLock;

/// Cenovnik dostave. Oba broja važe samo zajedno.
pub struct Tariff {
    pub base: u32,
    pub per_kg: u32,
}

/// Cena jedne pošiljke. `weigh` čeka vagu i traje dugo.
pub fn quote<W>(tariff: &RwLock<Tariff>, weigh: W) -> u32
where
    W: FnOnce() -> u32,
{
    // Čuvar ima ime, pa živi do kraja funkcije.
    let now = tariff.read().unwrap();
    // Vaga se čeka, a cenovnik je zaključan za svaku izmenu.
    let kg = weigh();
    now.base + kg * now.per_kg
}

/// Čeka dok i poslednji čitalac ne pusti svog čuvara.
pub fn publish(tariff: &RwLock<Tariff>, new: Tariff) {
    *tariff.write().unwrap() = new;
}
