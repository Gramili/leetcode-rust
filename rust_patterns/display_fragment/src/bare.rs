use std::fmt::{self, Display, Write};

struct Money(u32);

impl Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        // Svaki deo ide pravo na odredište.
        write!(f, "{}.{:02}", self.0 / 100, self.0 % 100)
    }
}

/// Iznos u dinarima, od broja para. Još nije tekst, nego uputstvo.
pub fn money(para: u32) -> impl Display {
    Money(para)
}

struct Row<'a> {
    name: &'a str,
    para: u32,
}

impl Display for Row<'_> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        // Poziv funkcije `money` ovde ne pravi tekst.
        write!(f, "{:<8}{:>9}", self.name, money(self.para))
    }
}

/// Red računa: naziv levo, iznos desno.
pub fn row<'a>(name: &'a str, para: u32) -> impl Display + 'a {
    Row { name, para }
}

pub fn receipt(items: &[(&str, u32)], out: &mut String) -> fmt::Result {
    for (name, para) in items {
        // Tek ovde se nešto ispisuje, i to odmah u `out`.
        writeln!(out, "{}", row(name, *para))?;
    }
    Ok(())
}
