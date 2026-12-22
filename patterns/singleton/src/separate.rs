/// Izvor brojeva: svaki sledeći je za jedan veći.
pub struct Ids {
    next: u64,
}

impl Ids {
    pub fn new() -> Ids {
        Ids { next: 1 }
    }

    pub fn next_id(&mut self) -> u64 {
        let id = self.next;
        self.next += 1;
        id
    }
}

impl Default for Ids {
    fn default() -> Self {
        Ids::new()
    }
}

/// Deo programa koji izdaje dokumente.
pub struct Module {
    name: String,
    ids: Ids,
}

impl Module {
    /// Modulu treba izvor brojeva, pa ga sam napravi.
    pub fn new(name: &str) -> Module {
        Module {
            name: name.to_string(),
            ids: Ids::new(),
        }
    }

    pub fn issue(&mut self) -> u64 {
        self.ids.next_id()
    }
}

/// Brojevi dokumenata, redom kojim su moduli zvani.
pub fn run(calls: &[&str]) -> Vec<u64> {
    let mut modules: Vec<Module> = Vec::new();
    let mut issued = Vec::new();
    for &name in calls {
        // Modul nastaje kad prvi put zatreba.
        let at = modules.iter().position(|m| m.name == name);
        let at = at.unwrap_or_else(|| {
            modules.push(Module::new(name));
            modules.len() - 1
        });
        issued.push(modules[at].issue());
    }
    issued
}
