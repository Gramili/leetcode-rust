use std::rc::Rc;

/// Isti izveštaj, ali se spisak kolona deli dok ga neko ne promeni.
#[derive(Clone)]
pub struct Report {
    pub title: String,
    pub currency: String,
    pub columns: Rc<Vec<String>>,
}

impl Report {
    /// Ako spisak koristi još neko, prvo se napravi sopstveni.
    pub fn add_column(&mut self, name: &str) {
        let columns = Rc::make_mut(&mut self.columns);
        columns.push(name.to_string());
    }

    pub fn describe(&self) -> String {
        let columns = self.columns.join(", ");
        format!("{}: {} [{}]", self.title, columns, self.currency)
    }
}

/// Nov izveštaj po šablonu, sa dodatnim kolonama.
pub fn quarterly(template: &Report, title: &str, extra: &[&str]) -> Report {
    // Ovde se spisak kolona ne prepisuje, samo raste brojač vlasnika.
    let mut report = template.clone();
    report.title = title.to_string();
    for &column in extra {
        report.add_column(column);
    }
    report
}
