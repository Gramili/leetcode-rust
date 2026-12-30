//! Izmena baze: kostur jamči da se posle neuspeha stanje vrati i da se
//! brava otpusti, ma u kom koraku izmena pala.

#[derive(Clone, Debug)]
struct Db {
    version: u32,
    columns: Vec<String>,
    locked: bool,
}

/// AbstractClass: dva obavezna koraka i gotov kostur.
trait Migration {
    fn version(&self) -> u32;
    fn apply(&self, db: &mut Db) -> Result<(), String>;

    /// Provera posle izmene; ako je nema, izmena se prihvata.
    fn verify(&self, _db: &Db) -> Result<(), String> {
        Ok(())
    }

    /// Template method: red koraka i vraćanje su samo ovde.
    fn run(&self, db: &mut Db) -> Result<(), String> {
        if db.version >= self.version() {
            return Ok(()); // već urađeno
        }
        db.locked = true;
        // Radi se na kopiji, pa neuspeh ne dira original.
        let mut draft = db.clone();
        let applied = self.apply(&mut draft);
        let result = applied.and_then(|()| self.verify(&draft));
        if result.is_ok() {
            draft.version = self.version();
            *db = draft;
        }
        // Izvršava se i posle uspeha i posle greške.
        db.locked = false;
        result
    }
}

/// ConcreteClass: dodaje kolonu; provera joj ne treba.
struct AddEmail;

impl Migration for AddEmail {
    fn version(&self) -> u32 {
        2
    }
    fn apply(&self, db: &mut Db) -> Result<(), String> {
        db.columns.push("email".into());
        Ok(())
    }
}

/// ConcreteClass: obriše previše, a provera to otkrije.
struct DropOld;

impl Migration for DropOld {
    fn version(&self) -> u32 {
        3
    }
    fn apply(&self, db: &mut Db) -> Result<(), String> {
        db.columns.retain(|c| c == "email");
        Ok(())
    }
    fn verify(&self, db: &Db) -> Result<(), String> {
        if db.columns.iter().any(|c| c == "id") {
            return Ok(());
        }
        Err("nema kolone id".into())
    }
}

fn main() {
    let columns = vec!["id".into(), "fax".into()];
    let mut db = Db {
        version: 1,
        columns,
        locked: false,
    };
    let steps: [&dyn Migration; 3] = [&AddEmail, &AddEmail, &DropOld];
    for step in steps {
        let result = step.run(&mut db);
        println!("v{} {:?} {result:?}", db.version, db.columns);
    }
    println!("zaključana: {}", db.locked);
}
