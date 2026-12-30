//! Izvoz u HTML i Markdown: porodica je određena tipom, bez `Box`.
use std::fmt::Display;

/// AbstractFactory: tipovi delova su povezani sa formatom, pa ih već
/// prevodilac drži zajedno.
trait Format {
    type Title: Display;
    type Row: Display;
    fn title(text: &str) -> Self::Title;
    fn row(cells: &[&str]) -> Self::Row;
}

// ----- HTML -----
struct Html;
struct HtmlTitle(String);
struct HtmlRow(Vec<String>);

impl Display for HtmlTitle {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "<h1>{}</h1>", self.0)
    }
}
impl Display for HtmlRow {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "<tr><td>{}</td></tr>", self.0.join("</td><td>"))
    }
}

/// U HTML-u posebno značenje imaju `&` i `<`.
fn escape_html(text: &str) -> String {
    text.replace('&', "&amp;").replace('<', "&lt;")
}

impl Format for Html {
    type Title = HtmlTitle;
    type Row = HtmlRow;
    fn title(text: &str) -> HtmlTitle {
        HtmlTitle(escape_html(text))
    }
    fn row(cells: &[&str]) -> HtmlRow {
        HtmlRow(cells.iter().map(|c| escape_html(c)).collect())
    }
}

// ----- Markdown -----
struct Markdown;
struct MdTitle(String);
struct MdRow(Vec<String>);

impl Display for MdTitle {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "# {}", self.0)
    }
}
impl Display for MdRow {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "| {} |", self.0.join(" | "))
    }
}

impl Format for Markdown {
    type Title = MdTitle;
    type Row = MdRow;
    fn title(text: &str) -> MdTitle {
        MdTitle(text.to_string())
    }
    /// U tabeli je poseban znak uspravna crta.
    fn row(cells: &[&str]) -> MdRow {
        MdRow(cells.iter().map(|c| c.replace('|', "\\|")).collect())
    }
}

/// Klijent: format je parametar tipa, bira se pri prevođenju.
fn export<F: Format>(title: &str, rows: &[&[&str]]) {
    println!("{}", F::title(title));
    for cells in rows {
        println!("{}", F::row(cells));
    }
}

fn main() {
    let rows: [&[&str]; 1] = [&["a|b", "x < 5"]];
    export::<Html>("Alat & pribor", &rows);
    export::<Markdown>("Alat & pribor", &rows);
}
