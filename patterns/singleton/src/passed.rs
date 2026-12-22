use std::sync::atomic::{AtomicU64, Ordering};

/// Običan tip: može da ih bude koliko treba.
pub struct Ids {
    next: AtomicU64,
}

impl Ids {
    pub fn starting_at(first: u64) -> Ids {
        Ids {
            next: AtomicU64::new(first),
        }
    }

    pub fn next_id(&self) -> u64 {
        self.next.fetch_add(1, Ordering::Relaxed)
    }
}

/// Modul pozajmljuje tuđi izvor, i to mu piše u tipu.
pub struct Module<'a> {
    name: &'a str,
    ids: &'a Ids,
}

impl<'a> Module<'a> {
    pub fn new(name: &'a str, ids: &'a Ids) -> Module<'a> {
        Module { name, ids }
    }

    pub fn issue(&self) -> u64 {
        self.ids.next_id()
    }
}

/// Brojevi dokumenata, redom kojim su moduli zvani.
pub fn run(calls: &[&str]) -> Vec<u64> {
    // Jedini izvor nastaje ovde, na vrhu, i svi dobijaju isti.
    let ids = Ids::starting_at(1);
    let mut modules: Vec<Module> = Vec::new();
    let mut issued = Vec::new();
    for &name in calls {
        let at = modules.iter().position(|m| m.name == name);
        let at = at.unwrap_or_else(|| {
            modules.push(Module::new(name, &ids));
            modules.len() - 1
        });
        issued.push(modules[at].issue());
    }
    issued
}
