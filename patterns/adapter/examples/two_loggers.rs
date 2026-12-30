//! Dva tuđa dnevnika iza jednog trait-a, svaki sa svojom skalom važnosti.

/// Skala našeg programa.
#[derive(Clone, Copy)]
enum Level {
    Info,
    Error,
}

/// Target: ono što program zove.
trait Log {
    fn log(&mut self, level: Level, text: &str);
}

/// Adaptee: sistemski dnevnik. Manji broj je važnija poruka.
struct Journal {
    lines: Vec<(u8, String)>,
}

impl Journal {
    fn emit(&mut self, priority: u8, line: String) {
        self.lines.push((priority, line));
    }
}

/// Adaptee: servis u oblaku. Veći broj je važnija poruka.
struct Cloud {
    records: Vec<(u32, String)>,
}

impl Cloud {
    fn record(&mut self, severity: u32, message: &str) {
        self.records.push((severity, message.to_string()));
    }
}

/// Adapter za sistemski dnevnik; dodaje i ime programa.
struct JournalLog<'a> {
    journal: &'a mut Journal,
    program: &'static str,
}

impl Log for JournalLog<'_> {
    fn log(&mut self, level: Level, text: &str) {
        let priority = match level {
            Level::Info => 6,
            Level::Error => 3,
        };
        let line = format!("{}: {text}", self.program);
        self.journal.emit(priority, line);
    }
}

/// Adapter za oblak: ista skala, drugi brojevi.
struct CloudLog<'a> {
    cloud: &'a mut Cloud,
}

impl Log for CloudLog<'_> {
    fn log(&mut self, level: Level, text: &str) {
        let severity = match level {
            Level::Info => 200,
            Level::Error => 500,
        };
        self.cloud.record(severity, text);
    }
}

/// Client: posao koji ne zna gde se beleži.
fn import(log: &mut dyn Log) {
    log.log(Level::Info, "uvoz počeo");
    log.log(Level::Error, "red 7 je neispravan");
}

fn main() {
    let mut journal = Journal { lines: Vec::new() };
    let mut cloud = Cloud {
        records: Vec::new(),
    };
    import(&mut JournalLog {
        journal: &mut journal,
        program: "uvoz",
    });
    import(&mut CloudLog { cloud: &mut cloud });

    // Adapteri su samo pozajmili dnevnike, pa se oni sada čitaju.
    for (priority, line) in &journal.lines {
        println!("journal {priority}  {line}");
    }
    for (severity, message) in &cloud.records {
        println!("cloud {severity}  {message}");
    }
}
