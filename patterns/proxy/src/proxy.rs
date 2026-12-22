use std::collections::HashMap;

/// Subject: ono što klijentima treba, ma ko odgovarao.
pub trait Reports {
    fn total(&mut self, month: u32) -> u32;
    fn add(&mut self, month: u32, amount: u32);
}

/// RealSubject: sve prodaje, i broj skupih upita.
#[derive(Default)]
pub struct Database {
    sales: Vec<(u32, u32)>,
    queries: u32,
}

impl Database {
    pub fn queries(&self) -> u32 {
        self.queries
    }
}

impl Reports for Database {
    /// Zbir za mesec. Prolazi kroz sve prodaje, pa je spor.
    fn total(&mut self, month: u32) -> u32 {
        self.queries += 1;
        let of_month = self.sales.iter().filter(|s| s.0 == month);
        of_month.map(|s| s.1).sum()
    }

    fn add(&mut self, month: u32, amount: u32) {
        self.sales.push((month, amount));
    }
}

/// Proxy: isti trait, a unutra original i već poznati odgovori.
pub struct CachedReports<R> {
    inner: R,
    known: HashMap<u32, u32>,
}

impl<R: Reports> CachedReports<R> {
    pub fn new(inner: R) -> CachedReports<R> {
        let known = HashMap::new();
        CachedReports { inner, known }
    }

    /// Samo za čitanje, da se keš ne može zaobići upisom.
    pub fn inner(&self) -> &R {
        &self.inner
    }
}

impl<R: Reports> Reports for CachedReports<R> {
    fn total(&mut self, month: u32) -> u32 {
        if let Some(&total) = self.known.get(&month) {
            // Original za ovo pitanje neće ni saznati.
            return total;
        }
        let total = self.inner.total(month);
        self.known.insert(month, total);
        total
    }

    /// I upis prolazi ovuda, pa proxy zna šta više ne važi.
    fn add(&mut self, month: u32, amount: u32) {
        self.inner.add(month, amount);
        self.known.remove(&month);
    }
}

/// Klijenti: ne znaju da li ispred baze stoji iko.
pub fn dashboard(reports: &mut dyn Reports, month: u32) -> String {
    format!("mesec {month}: {}", reports.total(month))
}

pub fn export(reports: &mut dyn Reports, month: u32) -> String {
    format!("{month};{}", reports.total(month))
}
