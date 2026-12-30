//! Izveštaji i formati: šta se piše i kako se piše su dva spiska.

/// Implementor: ume da napiše tabelu, a ne zna o čemu je.
trait Format {
    fn row(&self, cells: &[String]) -> String;
}

struct Csv;
struct Markdown;

impl Format for Csv {
    fn row(&self, cells: &[String]) -> String {
        // Zarez u tekstu je opasan samo ovde, pa ga samo Csv i rešava.
        let quoted: Vec<String> = cells
            .iter()
            .map(|c| match c.contains([',', '"']) {
                true => format!("\"{}\"", c.replace('"', "\"\"")),
                false => c.clone(),
            })
            .collect();
        quoted.join(",")
    }
}

impl Format for Markdown {
    fn row(&self, cells: &[String]) -> String {
        format!("| {} |", cells.join(" | "))
    }
}

/// Abstraction: izveštaj bira redove, a format dobija kao argument.
trait Report {
    fn rows(&self) -> Vec<Vec<String>>;

    fn export(&self, format: &dyn Format) -> String {
        let rows = self.rows();
        let lines: Vec<_> = rows.iter().map(|r| format.row(r)).collect();
        lines.join("\n")
    }
}

/// RefinedAbstraction: prodaja sa zbirom na kraju.
struct Sales(Vec<(&'static str, u32)>);

/// RefinedAbstraction: samo roba koje je ostalo malo.
struct LowStock(Vec<(&'static str, u32)>);

impl Report for Sales {
    fn rows(&self) -> Vec<Vec<String>> {
        let sum: u32 = self.0.iter().map(|(_, n)| n).sum();
        let all = self.0.iter().copied().chain([("ukupno", sum)]);
        all.map(|(a, n)| vec![a.into(), n.to_string()]).collect()
    }
}

impl Report for LowStock {
    fn rows(&self) -> Vec<Vec<String>> {
        let few = self.0.iter().filter(|(_, n)| *n < 5);
        few.map(|(a, n)| vec![a.to_string(), n.to_string()])
            .collect()
    }
}

fn main() {
    let sales = Sales(vec![("čaj, zeleni", 30), ("kafa", 50)]);
    let stock = LowStock(vec![("čaj, zeleni", 2), ("kafa", 40)]);
    println!("{}", sales.export(&Csv));
    println!("{}", sales.export(&Markdown));
    println!("{}", stock.export(&Csv));
}
