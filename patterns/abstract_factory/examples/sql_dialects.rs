//! Isti upit za tri baze: navodnici i oznake parametara idu u paru.

/// AbstractProduct: kako se piše ime tabele ili kolone.
trait Names {
    fn quote(&self, name: &str) -> String;
}

/// AbstractProduct: kako se obeležava n-ti parametar.
trait Params {
    fn mark(&self, n: usize) -> String;
}

/// AbstractFactory: dijalekt daje oba pravila, pa ona pripadaju istoj bazi.
trait Dialect {
    fn names(&self) -> Box<dyn Names>;
    fn params(&self) -> Box<dyn Params>;
}

/// ConcreteProduct: znak ispred i iza imena.
struct Quotes(char, char);
impl Names for Quotes {
    fn quote(&self, name: &str) -> String {
        format!("{}{name}{}", self.0, self.1)
    }
}

/// ConcreteProduct: parametri sa rednim brojem, `$1` ili `@p1`.
struct Numbered(&'static str);
impl Params for Numbered {
    fn mark(&self, n: usize) -> String {
        format!("{}{n}", self.0)
    }
}

/// ConcreteProduct: svaki parametar je `?`, važi samo redosled.
struct Positional;
impl Params for Positional {
    fn mark(&self, _n: usize) -> String {
        "?".to_string()
    }
}

struct Postgres;
impl Dialect for Postgres {
    fn names(&self) -> Box<dyn Names> {
        Box::new(Quotes('"', '"'))
    }
    fn params(&self) -> Box<dyn Params> {
        Box::new(Numbered("$"))
    }
}

struct MySql;
impl Dialect for MySql {
    fn names(&self) -> Box<dyn Names> {
        Box::new(Quotes('`', '`'))
    }
    fn params(&self) -> Box<dyn Params> {
        Box::new(Positional)
    }
}

/// Treća porodica, sastavljena od postojećih delova.
struct SqlServer;
impl Dialect for SqlServer {
    fn names(&self) -> Box<dyn Names> {
        Box::new(Quotes('[', ']'))
    }
    fn params(&self) -> Box<dyn Params> {
        Box::new(Numbered("@p"))
    }
}

/// Klijent: slaže upit i ne pominje nijednu bazu.
fn find(dialect: &dyn Dialect, table: &str, columns: &[&str]) -> String {
    let (names, params) = (dialect.names(), dialect.params());
    let tests: Vec<String> = columns
        .iter()
        .enumerate()
        .map(|(i, c)| [names.quote(c), params.mark(i + 1)].join(" = "))
        .collect();
    let table = names.quote(table);
    format!("SELECT * FROM {table} WHERE {}", tests.join(" AND "))
}

fn main() {
    // `order` je rezervisana reč, pa bez navodnika upit ne prolazi.
    let columns = ["user", "year"];
    println!("{}", find(&Postgres, "order", &columns));
    println!("{}", find(&MySql, "order", &columns));
    println!("{}", find(&SqlServer, "order", &columns));
}
