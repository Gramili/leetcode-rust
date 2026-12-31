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
    // Zaključa, pročita jedan broj i odmah otključa.
    let base = tariff.read().unwrap().base;
    let kg = weigh();
    // Drugo zaključavanje, a možda i drugi cenovnik.
    let per_kg = tariff.read().unwrap().per_kg;
    base + kg * per_kg
}

/// Nov cenovnik ide preko starog, na isto mesto.
pub fn publish(tariff: &RwLock<Tariff>, new: Tariff) {
    *tariff.write().unwrap() = new;
}
