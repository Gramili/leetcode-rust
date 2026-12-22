/// Izveštaj: naslov, valuta iznosa i kolone tabele.
pub struct Report {
    pub title: String,
    pub currency: String,
    pub columns: Vec<String>,
}

impl Report {
    /// Prazan izveštaj. Dok nije rečeno drugačije, valuta je dinar.
    pub fn new(title: &str) -> Report {
        Report {
            title: title.to_string(),
            currency: "RSD".to_string(),
            columns: Vec::new(),
        }
    }

    pub fn describe(&self) -> String {
        let columns = self.columns.join(", ");
        format!("{}: {} [{}]", self.title, columns, self.currency)
    }
}

/// Kopija, polje po polje. Napisana je dok izveštaj nije imao valutu.
pub fn copy_of(template: &Report, title: &str) -> Report {
    let mut copy = Report::new(title);
    copy.columns = template.columns.clone();
    copy
}

/// Nov izveštaj po šablonu, sa dodatnim kolonama.
pub fn quarterly(template: &Report, title: &str, extra: &[&str]) -> Report {
    let mut report = copy_of(template, title);
    for &column in extra {
        report.columns.push(column.to_string());
    }
    report
}
