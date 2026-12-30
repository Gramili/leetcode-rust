//! Cenovnik kao podatak: formula popusta je stablo brojčanih izraza, pa se
//! menja bez izmene programa koji naplaćuje.

/// Context: porudžbina na koju se formula primenjuje.
struct Order {
    total: i64,
    items: i64,
}

/// Izraz čija je vrednost broj dinara.
enum Expr {
    /// TerminalExpression: vrednosti bez dece.
    Number(i64),
    Total,
    Items,
    /// NonterminalExpression: računaju od vrednosti svoje dece.
    Percent(i64, Box<Expr>),
    Times(Box<Expr>, Box<Expr>),
    Min(Box<Expr>, Box<Expr>),
    /// Uslov: ako je prvi bar koliko drugi, treći, inače nula.
    IfAtLeast(Box<Expr>, Box<Expr>, Box<Expr>),
}

use Expr::*;

impl Expr {
    fn eval(&self, order: &Order) -> i64 {
        match self {
            Number(n) => *n,
            Total => order.total,
            Items => order.items,
            Percent(p, of) => of.eval(order) * p / 100,
            Times(a, b) => a.eval(order) * b.eval(order),
            Min(a, b) => a.eval(order).min(b.eval(order)),
            IfAtLeast(a, b, then) => {
                if a.eval(order) < b.eval(order) {
                    return 0; // treća grana se ne računa
                }
                then.eval(order)
            }
        }
    }

    /// Drugo čitanje istog stabla: tekst za kupca.
    fn explain(&self) -> String {
        match self {
            Number(n) => n.to_string(),
            Total => "iznos".to_string(),
            Items => "komada".to_string(),
            Percent(p, of) => format!("{p}% × {}", of.explain()),
            Times(a, b) => format!("{} × {}", a.explain(), b.explain()),
            Min(a, b) => {
                format!("manje od ({}, {})", a.explain(), b.explain())
            }
            IfAtLeast(a, b, then) => {
                let test = format!("{} ≥ {}", a.explain(), b.explain());
                format!("ako {test}: {}", then.explain())
            }
        }
    }
}

fn main() {
    // Za bar tri komada: 10 %, ali najviše 50 dinara po komadu.
    let cap = Times(Box::new(Number(50)), Box::new(Items));
    let cut = Min(Box::new(Percent(10, Box::new(Total))), Box::new(cap));
    let three = Box::new(Number(3));
    let rule = IfAtLeast(Box::new(Items), three, Box::new(cut));

    println!("{}", rule.explain());
    for (total, items) in [(1200, 3), (9000, 4), (9000, 2)] {
        let off = rule.eval(&Order { total, items });
        println!("{total} din, {items} kom: popust {off}");
    }
}
