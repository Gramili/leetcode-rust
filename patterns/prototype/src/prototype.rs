/// Prototype: izveštaj koji ume sam sebe da prepiše. `Clone` obuhvata
/// svako polje, i ono koje će tek biti dodato.
#[derive(Clone)]
pub struct Report {
    pub title: String,
    pub currency: String,
    pub columns: Vec<String>,
}

impl Report {
    pub fn describe(&self) -> String {
        let columns = self.columns.join(", ");
        format!("{}: {} [{}]", self.title, columns, self.currency)
    }
}

/// Registar: gotovi primerci pod imenom. Novu vrstu izveštaja dodaje
/// podatak, a ne nov kod.
#[derive(Default)]
pub struct Catalog {
    items: Vec<(String, Report)>,
}

impl Catalog {
    pub fn register(&mut self, name: &str, report: Report) {
        self.items.push((name.to_string(), report));
    }

    /// Daje samo kopiju, pa niko spolja ne može da promeni šablon.
    pub fn make(&self, name: &str) -> Option<Report> {
        let (_, found) = self.items.iter().find(|(n, _)| n == name)?;
        Some(found.clone())
    }
}

/// Klijent: pominje samo ono po čemu se nov izveštaj razlikuje.
pub fn quarterly(
    catalog: &Catalog,
    name: &str, // naziv šablona
    title: &str,
    extra: &[&str],
) -> Option<Report> {
    let mut report = catalog.make(name)?;
    report.title = title.to_string();
    for &column in extra {
        report.columns.push(column.to_string());
    }
    Some(report)
}
