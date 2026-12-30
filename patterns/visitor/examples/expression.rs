//! Formula u tabeli: posetilac koji vraća vrednost. Računanje, ispis i
//! spisak ćelija su tri odvojena posla nad istim stablom.

/// Element: čvorovi formule.
enum Expr {
    Num(i64),
    Cell(&'static str),
    Add(Box<Expr>, Box<Expr>),
    Mul(Box<Expr>, Box<Expr>),
}

/// Visitor sa rezultatom: svaka operacija bira svoj tip `Out`.
trait Visitor {
    type Out;
    fn num(&mut self, value: i64) -> Self::Out;
    fn cell(&mut self, name: &'static str) -> Self::Out;
    /// Decu dobija već posećenu, pa o obilasku ne brine.
    fn add(&mut self, a: Self::Out, b: Self::Out) -> Self::Out;
    fn mul(&mut self, a: Self::Out, b: Self::Out) -> Self::Out;
}

impl Expr {
    /// Jedini `match` u programu i jedini obilazak.
    fn accept<V: Visitor>(&self, v: &mut V) -> V::Out {
        match self {
            Expr::Num(value) => v.num(*value),
            Expr::Cell(name) => v.cell(name),
            Expr::Add(a, b) => {
                let (a, b) = (a.accept(v), b.accept(v));
                v.add(a, b)
            }
            Expr::Mul(a, b) => {
                let (a, b) = (a.accept(v), b.accept(v));
                v.mul(a, b)
            }
        }
    }
}

/// ConcreteVisitor: vrednost, ili `None` kad ćelija ne postoji.
struct Eval<'a>(&'a [(&'a str, i64)]);

impl Visitor for Eval<'_> {
    type Out = Option<i64>;
    fn num(&mut self, value: i64) -> Self::Out {
        Some(value)
    }
    fn cell(&mut self, name: &'static str) -> Self::Out {
        self.0.iter().find(|(n, _)| *n == name).map(|(_, v)| *v)
    }
    fn add(&mut self, a: Self::Out, b: Self::Out) -> Self::Out {
        a?.checked_add(b?)
    }
    fn mul(&mut self, a: Self::Out, b: Self::Out) -> Self::Out {
        a?.checked_mul(b?)
    }
}

/// ConcreteVisitor: tekst i da li je na vrhu sabiranje.
struct Print;

impl Visitor for Print {
    type Out = (String, bool);
    fn num(&mut self, value: i64) -> Self::Out {
        (value.to_string(), false)
    }
    fn cell(&mut self, name: &'static str) -> Self::Out {
        (name.to_string(), false)
    }
    fn add(&mut self, a: Self::Out, b: Self::Out) -> Self::Out {
        (format!("{} + {}", a.0, b.0), true)
    }
    fn mul(&mut self, a: Self::Out, b: Self::Out) -> Self::Out {
        // Zagrada treba samo zbiru unutar proizvoda.
        let wrap = |(t, sum)| if sum { format!("({t})") } else { t };
        (format!("{} * {}", wrap(a), wrap(b)), false)
    }
}

fn main() {
    // (A1 + 2) * B1
    let sum = Expr::Add(Expr::Cell("A1").into(), Expr::Num(2).into());
    let formula = Expr::Mul(sum.into(), Expr::Cell("B1").into());

    println!("{}", formula.accept(&mut Print).0);
    let full = [("A1", 5), ("B1", 3)];
    println!("{:?}", formula.accept(&mut Eval(&full)));
    println!("{:?}", formula.accept(&mut Eval(&full[..1])));
}
