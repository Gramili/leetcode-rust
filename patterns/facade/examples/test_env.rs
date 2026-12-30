//! Okruženje za test: fasada podiže delove redom, a gasi ih obrnuto, i
//! kad test padne.
use std::cell::RefCell;

type Trace = RefCell<Vec<&'static str>>;

/// Podsistem: baza u memoriji.
struct Database<'a> {
    trace: &'a Trace,
    rows: Vec<&'static str>,
}

/// Podsistem: server koji koristi bazu.
struct Server<'a> {
    trace: &'a Trace,
}

impl<'a> Database<'a> {
    fn open(trace: &'a Trace) -> Self {
        trace.borrow_mut().push("baza +");
        Database {
            trace,
            rows: Vec::new(),
        }
    }
}

impl<'a> Server<'a> {
    fn listen(trace: &'a Trace) -> Self {
        trace.borrow_mut().push("server +");
        Server { trace }
    }
}

impl Drop for Database<'_> {
    fn drop(&mut self) {
        self.trace.borrow_mut().push("baza -");
    }
}

impl Drop for Server<'_> {
    fn drop(&mut self) {
        self.trace.borrow_mut().push("server -");
    }
}

/// Facade. Polja se oslobađaju redom kojim su napisana, pa server stoji
/// ispred baze: gasi se prvi.
struct TestEnv<'a> {
    _server: Server<'a>,
    database: Database<'a>,
}

impl<'a> TestEnv<'a> {
    /// Sve što test traži: baza, početni podaci, pa server.
    fn start(trace: &'a Trace) -> Self {
        let mut database = Database::open(trace);
        database.rows.extend(["ana", "bojan"]);
        TestEnv {
            _server: Server::listen(trace),
            database,
        }
    }

    fn users(&self) -> usize {
        self.database.rows.len()
    }
}

/// Test koji odustane na pola, pre bilo kakvog čišćenja.
fn failing_test(trace: &Trace) -> Result<(), String> {
    let env = TestEnv::start(trace);
    if env.users() != 3 {
        return Err(format!("korisnika: {}, očekivano 3", env.users()));
    }
    Ok(())
}

fn main() {
    let trace = Trace::default();
    println!("test: {:?}", failing_test(&trace));
    println!("trag: {}", trace.borrow().join(", "));
}
