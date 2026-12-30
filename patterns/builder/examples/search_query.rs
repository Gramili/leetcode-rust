//! SQL upit čiji uslovi zavise od toga šta je korisnik popunio.

/// Builder: delovi upita, redom kako stižu.
struct Query {
    table: &'static str,
    tests: Vec<String>,
    args: Vec<String>,
    limit: Option<u32>,
}

impl Query {
    fn from(table: &'static str) -> Query {
        Query {
            table,
            tests: vec![],
            args: vec![],
            limit: None,
        }
    }

    /// Kolona i poređenje pišu se u kodu (`&'static str`), a vrednost
    /// stiže spolja i nikad ne ulazi u tekst upita.
    fn filter(&mut self, test: &'static str, value: &str) -> &mut Self {
        self.args.push(value.to_string());
        // Redni broj prati broj vrednosti, ma koliko uslova da ih ima.
        self.tests.push(format!("{test} ${}", self.args.len()));
        self
    }

    fn limit(&mut self, rows: u32) -> &mut Self {
        self.limit = Some(rows);
        self
    }

    /// Product: tekst i vrednosti. Tek ovde se zna ima li uslova.
    fn build(&self) -> (String, Vec<String>) {
        let mut sql = format!("SELECT * FROM {}", self.table);
        if !self.tests.is_empty() {
            sql += &format!(" WHERE {}", self.tests.join(" AND "));
        }
        if let Some(rows) = self.limit {
            sql += &format!(" LIMIT {rows}");
        }
        (sql, self.args.clone())
    }
}

/// Klijent: popunjeno polje dodaje uslov, prazno ne dodaje ništa.
fn search(city: Option<&str>, min: Option<&str>) {
    let mut query = Query::from("kupci");
    query.limit(20);
    if let Some(city) = city {
        query.filter("grad =", city);
    }
    if let Some(min) = min {
        query.filter("promet >", min);
    }
    let (sql, args) = query.build();
    println!("{sql}  {args:?}");
}

fn main() {
    search(None, None);
    search(Some("Niš"), Some("500"));
    search(None, Some("500"));
    // Pokušaj da se kroz polje ubaci SQL ostaje obična vrednost.
    search(Some("' OR 1=1"), None);
}
