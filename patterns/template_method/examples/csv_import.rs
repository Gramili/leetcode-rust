//! Uvoz tabele: čitanje, brojanje redova i skupljanje grešaka su kostur,
//! a svaka vrsta zapisa objašnjava samo kako se čita jedan red.
use std::fmt::Debug;

/// Koraci koje vrsta zapisa popunjava.
trait Record: Sized + Debug {
    const COLUMNS: usize;

    fn parse(cells: &[&str]) -> Result<Self, String>;

    /// Korak sa podrazumevanim ponašanjem: dodatna provera.
    fn check(&self) -> Result<(), String> {
        Ok(())
    }
}

/// Template method kao slobodna funkcija: niko ne može da je zameni.
fn import<R: Record>(text: &str) -> (Vec<R>, Vec<String>) {
    let (mut good, mut bad) = (Vec::new(), Vec::new());
    for (i, line) in text.lines().enumerate() {
        let cells: Vec<_> = line.split(';').map(str::trim).collect();
        // Broj kolona proverava kostur, pa `parse` sme da ih čita.
        let row = if cells.len() == R::COLUMNS {
            R::parse(&cells).and_then(|r| r.check().map(|()| r))
        } else {
            Err(format!("kolona: {}", cells.len()))
        };
        // Loš red ne prekida uvoz, nego se zapiše sa brojem reda.
        match row {
            Ok(record) => good.push(record),
            Err(e) => bad.push(format!("red {}: {e}", i + 1)),
        }
    }
    (good, bad)
}

fn number(cell: &str) -> Result<u32, String> {
    cell.parse().map_err(|_| format!("„{cell}“ nije broj"))
}

/// ConcreteClass: proizvod sa cenom, i sa sopstvenom proverom.
#[derive(Debug)]
struct Product(String, u32);

impl Record for Product {
    const COLUMNS: usize = 2;

    fn parse(cells: &[&str]) -> Result<Self, String> {
        Ok(Product(cells[0].to_string(), number(cells[1])?))
    }
    fn check(&self) -> Result<(), String> {
        if self.1 == 0 {
            return Err(format!("{} nema cenu", self.0));
        }
        Ok(())
    }
}

/// ConcreteClass: tačka na mapi; dodatna provera joj ne treba.
#[derive(Debug)]
struct Point(u32, u32);

impl Record for Point {
    const COLUMNS: usize = 2;

    fn parse(cells: &[&str]) -> Result<Self, String> {
        Ok(Point(number(cells[0])?, number(cells[1])?))
    }
}

fn main() {
    let text = "sir; 450\nhleb\nmleko; 0\njaja; dosta";
    let (good, bad) = import::<Product>(text);
    println!("proizvodi: {good:?}");
    for error in &bad {
        println!("{error}");
    }
    let (points, bad) = import::<Point>("3; 4\n0; 0");
    let points: Vec<_> = points.iter().map(|p| (p.0, p.1)).collect();
    println!("tačke: {points:?}, grešaka: {}", bad.len());
}
