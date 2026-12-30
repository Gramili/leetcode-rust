//! Makro: više komandi se izvršava kao jedna. Kad neka ne uspe, one pre
//! nje se poništavaju, unazad.

/// Receiver: spisak foldera na disku, ovde samo u memoriji.
type Disk = Vec<String>;

/// Command: izmena koja sme da ne uspe i ume da se poništi.
trait Command {
    fn execute(&mut self, disk: &mut Disk) -> Result<(), String>;
    fn undo(&mut self, disk: &mut Disk);
}

struct Create(&'static str);

impl Command for Create {
    fn execute(&mut self, disk: &mut Disk) -> Result<(), String> {
        if disk.iter().any(|d| d == self.0) {
            return Err(format!("{} već postoji", self.0));
        }
        disk.push(self.0.to_string());
        Ok(())
    }
    fn undo(&mut self, disk: &mut Disk) {
        disk.retain(|d| d != self.0);
    }
}

struct Rename(&'static str, &'static str);

impl Command for Rename {
    fn execute(&mut self, disk: &mut Disk) -> Result<(), String> {
        let old = disk.iter_mut().find(|d| *d == self.0);
        *old.ok_or(format!("nema {}", self.0))? = self.1.to_string();
        Ok(())
    }
    fn undo(&mut self, disk: &mut Disk) {
        if let Some(d) = disk.iter_mut().find(|d| *d == self.1) {
            *d = self.0.to_string();
        }
    }
}

/// MacroCommand: i sam je komanda, pa makro može da sadrži makro.
struct Macro(Vec<Box<dyn Command>>);

impl Command for Macro {
    fn execute(&mut self, disk: &mut Disk) -> Result<(), String> {
        for i in 0..self.0.len() {
            if let Err(e) = self.0[i].execute(disk) {
                // Samo urađeni deo, i to od poslednjeg ka prvom.
                for done in self.0[..i].iter_mut().rev() {
                    done.undo(disk);
                }
                return Err(e);
            }
        }
        Ok(())
    }
    fn undo(&mut self, disk: &mut Disk) {
        for command in self.0.iter_mut().rev() {
            command.undo(disk);
        }
    }
}

fn main() {
    let mut disk: Disk = vec!["slike".to_string()];
    let mut good = Macro(vec![
        Box::new(Create("novo")),
        Box::new(Rename("novo", "arhiva")),
    ]);
    println!("{:?} {disk:?}", good.execute(&mut disk));
    good.undo(&mut disk);
    println!("vraćeno {disk:?}");

    let mut bad = Macro(vec![
        Box::new(Create("novo")),
        Box::new(Rename("novo", "arhiva")),
        Box::new(Create("slike")), // ovaj folder već postoji
    ]);
    println!("{:?} {disk:?}", bad.execute(&mut disk));
}
