use std::collections::HashMap;

/// Sve prodaje, i broj skupih upita koje je baza izvršila.
#[derive(Default)]
pub struct Database {
    sales: Vec<(u32, u32)>,
    queries: u32,
}

impl Database {
    /// Zbir za mesec. Prolazi kroz sve prodaje, pa je spor.
    pub fn total(&mut self, month: u32) -> u32 {
        self.queries += 1;
        let of_month = self.sales.iter().filter(|s| s.0 == month);
        of_month.map(|s| s.1).sum()
    }

    pub fn add(&mut self, month: u32, amount: u32) {
        self.sales.push((month, amount));
    }

    pub fn queries(&self) -> u32 {
        self.queries
    }
}

/// Svako mesto koje čita izveštaj pamti odgovore za sebe.
#[derive(Default)]
pub struct Office {
    pub db: Database,
    seen_by_dashboard: HashMap<u32, u32>,
    seen_by_export: HashMap<u32, u32>,
}

impl Office {
    pub fn dashboard(&mut self, month: u32) -> u32 {
        if let Some(&total) = self.seen_by_dashboard.get(&month) {
            return total;
        }
        let total = self.db.total(month);
        self.seen_by_dashboard.insert(month, total);
        total
    }

    /// Izvoz je dodat kasnije i dobio svoj keš, po ugledu na pregled.
    pub fn export(&mut self, month: u32) -> u32 {
        if let Some(&total) = self.seen_by_export.get(&month) {
            return total;
        }
        let total = self.db.total(month);
        self.seen_by_export.insert(month, total);
        total
    }

    pub fn sale(&mut self, month: u32, amount: u32) {
        self.db.add(month, amount);
        self.seen_by_dashboard.remove(&month);
        // Ovaj red je pisan dok izvoz još nije imao svoj keš.
    }
}
