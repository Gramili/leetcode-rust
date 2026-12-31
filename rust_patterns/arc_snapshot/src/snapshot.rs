use std::mem;
use std::sync::{Arc, RwLock};

/// Cenovnik dostave. Kad se jednom objavi, više se ne menja.
pub struct Tariff {
    pub base: u32,
    pub per_kg: u32,
}

/// Brava čuva samo pokazivač na cenovnik koji sada važi.
pub type Current = RwLock<Arc<Tariff>>;

/// Cena jedne pošiljke. `weigh` čeka vagu i traje dugo.
pub fn quote<W>(current: &Current, weigh: W) -> u32
where
    W: FnOnce() -> u32,
{
    // Kopira se pokazivač, i brava se pušta na kraju reda.
    let now = Arc::clone(&current.read().unwrap());
    // Ma šta se za to vreme objavilo, `now` je i dalje isti.
    let kg = weigh();
    now.base + kg * now.per_kg
}

/// Nov cenovnik nastaje sa strane, pa se zameni pokazivač.
pub fn publish(current: &Current, new: Tariff) {
    let new = Arc::new(new);
    let old = mem::replace(&mut *current.write().unwrap(), new);
    // Brava je već puštena. Ako stari više niko ne čita,
    // oslobađa se ovde, a ne dok drugi čekaju.
    drop(old);
}
