//! Vrednost formule koju je neko napisao kao tekst: `(price - cost) * 1.2`.
//!
//! `evaluate` računa jednom. `Formula` se pročita jednom, pa se računa za
//! svaki red podataka, sa drugim vrednostima imena. Ništa od teksta se ne
//! izvršava kao program: postoje samo brojevi, imena i operacije odavde.
//!
//! Operacije, od najslabije: `+ -`, pa `* /`, pa minus ispred vrednosti, pa
//! `^`. Jednake idu sleva, samo `^` ide zdesna. Zato je `-2 ^ 2` isto što i
//! `-(2 ^ 2)`, kao u matematici i u Pythonu, a ne kao u Excelu.

use std::fmt::{self, Display, Formatter};

/// Vrsta broja u kojoj se računa. Ovde su `f64` i `i64`; za novac dodaj
/// svoju, nad decimalnim tipom koji projekat već ima.
pub trait Number: Copy {
    /// Zapis je od cifara i tačaka, bez znaka. `None` kad nije ispravan.
    fn read(digits: &str) -> Option<Self>;
    /// `None` kad rezultat ne postoji ili ne staje u tip.
    fn apply(op: Op, left: Self, right: Self) -> Option<Self>;
    fn negate(self) -> Option<Self>;
    fn is_zero(self) -> bool;
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Add,
    Subtract,
    Multiply,
    Divide,
    Power,
}

impl Number for f64 {
    fn read(digits: &str) -> Option<Self> {
        digits.parse().ok().filter(|x: &f64| x.is_finite())
    }
    fn apply(op: Op, left: Self, right: Self) -> Option<Self> {
        let value = match op {
            Op::Add => left + right,
            Op::Subtract => left - right,
            Op::Multiply => left * right,
            Op::Divide => left / right,
            Op::Power => left.powf(right),
        };
        // Beskonačno i NaN bi se inače tiho preneli do rezultata.
        value.is_finite().then_some(value)
    }
    fn negate(self) -> Option<Self> {
        Some(-self)
    }
    fn is_zero(self) -> bool {
        self == 0.0
    }
}

/// Deljenje odseca ka nuli: `7 / 2` je 3, a `-7 / 2` je -3.
impl Number for i64 {
    fn read(digits: &str) -> Option<Self> {
        digits.parse().ok()
    }
    fn apply(op: Op, left: Self, right: Self) -> Option<Self> {
        match op {
            Op::Add => left.checked_add(right),
            Op::Subtract => left.checked_sub(right),
            Op::Multiply => left.checked_mul(right),
            Op::Divide => left.checked_div(right),
            Op::Power => left.checked_pow(right.try_into().ok()?),
        }
    }
    fn negate(self) -> Option<Self> {
        self.checked_neg()
    }
    fn is_zero(self) -> bool {
        self == 0
    }
}

/// Šta ne valja i gde. `at` je mesto u tekstu, u bajtovima.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Problem {
    pub at: usize,
    pub kind: Kind,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    /// Umesto broja, imena ili zagrade stoji nešto drugo, ili kraj.
    ExpectedValue,
    /// Dve vrednosti jedna do druge: `2 (3)`, `2x`, `1 2`.
    ExpectedOperator,
    UnknownSymbol(char),
    /// Otvorena zagrada bez para.
    NotClosed,
    /// Zatvorena zagrada bez para.
    NotOpened,
    /// Dve tačke, ili broj koji ne staje u tip.
    BadNumber,
    /// Ime za koje pozivalac nema vrednost.
    UnknownName,
    DivisionByZero,
    /// Prevelik rezultat, ili nepostojeći, kao koren negativnog broja.
    OutOfRange,
}

impl Display for Problem {
    fn fmt(&self, f: &mut Formatter) -> fmt::Result {
        match self.kind {
            Kind::ExpectedValue => write!(f, "expected a number, a name or ("),
            Kind::ExpectedOperator => write!(f, "expected an operator"),
            Kind::UnknownSymbol(c) => write!(f, "unexpected character {c:?}"),
            Kind::NotClosed => write!(f, "this ( is never closed"),
            Kind::NotOpened => write!(f, "this ) has no matching ("),
            Kind::BadNumber => write!(f, "not a valid number"),
            Kind::UnknownName => write!(f, "unknown name"),
            Kind::DivisionByZero => write!(f, "division by zero"),
            Kind::OutOfRange => write!(f, "the result is undefined or too large"),
        }
    }
}
impl std::error::Error for Problem {}

impl Problem {
    /// Poruka za onoga ko je formulu pisao: tekst, pa ispod njega `^` na
    /// mestu greške. Računa se u znacima, pa radi i za `širina * 2`.
    pub fn pointing_at(&self, text: &str) -> String {
        let before = text.get(..self.at).unwrap_or(text).chars();
        // Prelom reda i tabulator bi pomerili strelicu.
        let line = text.replace(char::is_whitespace, " ");
        format!("{line}\n{}^ {self}", " ".repeat(before.count()))
    }
}

/// Korak pročitane formule: vrednost ide na stek, a operacija je skida.
#[derive(Clone, Copy, Debug)]
enum Step<N> {
    Value(N),
    /// Redni broj u `names`.
    Name(usize),
    Negate,
    Apply(Op),
}

/// Pročitana i proverena formula. Čuva se i računa koliko god puta treba.
#[derive(Clone, Debug)]
pub struct Formula<N> {
    /// Uz svaki korak ide njegovo mesto u tekstu, za poruku o grešci.
    steps: Vec<(Step<N>, usize)>,
    names: Vec<String>,
}

/// Ko čeka desnu stranu dok se formula čita.
#[derive(Clone, Copy, PartialEq)]
enum Waiting {
    Open,
    Negate,
    Apply(Op),
}

impl Waiting {
    /// Jačina. Otvorena zagrada je najslabija, pa zaustavlja svakog.
    fn rank(self) -> u8 {
        match self {
            Waiting::Open => 0,
            Waiting::Apply(Op::Add | Op::Subtract) => 1,
            Waiting::Apply(Op::Multiply | Op::Divide) => 2,
            Waiting::Negate => 3,
            Waiting::Apply(Op::Power) => 4,
        }
    }
    fn step<N>(self) -> Step<N> {
        match self {
            Waiting::Apply(op) => Step::Apply(op),
            _ => Step::Negate,
        }
    }
}

/// Računa jednom, bez imena.
pub fn evaluate<N: Number>(text: &str) -> Result<N, Problem> {
    Formula::parse(text)?.eval(|_| None)
}

impl<N: Number> Formula<N> {
    /// Čita tekst i nalazi svaku grešku koja ne zavisi od vrednosti imena.
    ///
    /// Nema rekurzije: zagrade čekaju u `Vec`, pa ni milion zagrada iz tuđeg
    /// unosa ne može da prepuni stack programa.
    pub fn parse(text: &str) -> Result<Self, Problem> {
        let (mut steps, mut names) = (Vec::new(), Vec::new());
        let mut waiting: Vec<(Waiting, usize)> = Vec::new();
        // Iza vrednosti je minus oduzimanje, a inače menja znak.
        let mut after_value = false;
        let mut open = 0;
        let mut next = 0;

        while let Some(c) = text[next..].chars().next() {
            let at = next;
            next += c.len_utf8();
            let fail = |kind| Err(Problem { at, kind });
            let in_number = |c: char| c.is_ascii_digit() || c == '.';
            let in_name = |c: char| c.is_alphabetic() || c == '_';
            if after_value && (c == '(' || in_number(c) || in_name(c)) {
                return fail(Kind::ExpectedOperator);
            }

            match c {
                _ if c.is_whitespace() => {}
                _ if in_number(c) => {
                    next = end_of(text, at, in_number);
                    let Some(value) = N::read(&text[at..next]) else {
                        return fail(Kind::BadNumber);
                    };
                    steps.push((Step::Value(value), at));
                    after_value = true;
                }
                _ if in_name(c) => {
                    // Tačka i cifra smeju u ime, ali ne na početak.
                    next = end_of(text, at, |c| in_name(c) || in_number(c));
                    steps.push((Step::Name(names.len()), at));
                    names.push(text[at..next].to_string());
                    after_value = true;
                }
                '(' => {
                    open += 1;
                    waiting.push((Waiting::Open, at));
                }
                ')' => {
                    if open == 0 {
                        return fail(Kind::NotOpened);
                    }
                    if !after_value {
                        return fail(Kind::ExpectedValue);
                    }
                    open -= 1;
                    while let Some((who, place)) = waiting.pop() {
                        if who == Waiting::Open {
                            break;
                        }
                        steps.push((who.step(), place));
                    }
                }
                '+' if !after_value => {}
                // Znak nikoga ne izvršava: u `2 * -3` množenje još čeka.
                '-' if !after_value => waiting.push((Waiting::Negate, at)),
                '+' | '-' | '*' | '/' | '^' => {
                    if !after_value {
                        return fail(Kind::ExpectedValue);
                    }
                    let new = Waiting::Apply(match c {
                        '+' => Op::Add,
                        '-' => Op::Subtract,
                        '*' => Op::Multiply,
                        '/' => Op::Divide,
                        _ => Op::Power,
                    });
                    // Jači ide pre novog. Jednak takođe, jer se računa
                    // sleva; samo `2 ^ 3 ^ 2` ide zdesna i znači 2 ^ 9.
                    let least = new.rank() + u8::from(c == '^');
                    while let Some((who, place)) = waiting.pop_if(|w| w.0.rank() >= least) {
                        steps.push((who.step(), place));
                    }
                    waiting.push((new, at));
                    after_value = false;
                }
                _ => return fail(Kind::UnknownSymbol(c)),
            }
        }

        if !after_value {
            let at = text.trim_end().len();
            let kind = Kind::ExpectedValue;
            return Err(Problem { at, kind });
        }
        while let Some((who, at)) = waiting.pop() {
            if who == Waiting::Open {
                let kind = Kind::NotClosed;
                return Err(Problem { at, kind });
            }
            steps.push((who.step(), at));
        }
        Ok(Formula { steps, names })
    }

    /// Imena redom kojim se javljaju, sa ponavljanjima. Proveri ih kad se
    /// formula snima, a ne tek kad se prvi put računa.
    pub fn names(&self) -> impl Iterator<Item = &str> {
        self.names.iter().map(String::as_str)
    }

    /// Vrednost formule. `value_of` daje vrednost imena, i samo preko njega
    /// formula vidi podatke.
    pub fn eval(&self, value_of: impl Fn(&str) -> Option<N>) -> Result<N, Problem> {
        let mut stack: Vec<N> = Vec::new();
        for &(step, at) in &self.steps {
            let fail = |kind| Problem { at, kind };
            // `parse` garantuje da operaciju uvek čekaju njene vrednosti.
            let mut pop = || stack.pop().expect("proverena formula");
            let value = match step {
                Step::Value(value) => value,
                Step::Name(i) => value_of(&self.names[i]).ok_or(fail(Kind::UnknownName))?,
                Step::Negate => pop().negate().ok_or(fail(Kind::OutOfRange))?,
                Step::Apply(op) => {
                    let (right, left) = (pop(), pop());
                    if op == Op::Divide && right.is_zero() {
                        return Err(fail(Kind::DivisionByZero));
                    }
                    N::apply(op, left, right).ok_or(fail(Kind::OutOfRange))?
                }
            };
            stack.push(value);
        }
        Ok(stack.pop().expect("proverena formula"))
    }
}

/// Gde se završava niz znakova koji počinje na `at` i ispunjava uslov.
fn end_of(text: &str, at: usize, belongs: impl Fn(char) -> bool) -> usize {
    let rest = &text[at..];
    at + rest.find(|c| !belongs(c)).unwrap_or(rest.len())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn whole(text: &str) -> Result<i64, Kind> {
        evaluate(text).map_err(|p| p.kind)
    }
    fn real(text: &str) -> Result<f64, Kind> {
        evaluate(text).map_err(|p| p.kind)
    }

    #[test]
    fn order_of_operations() {
        assert_eq!(whole("1 + 2 * 3"), Ok(7));
        assert_eq!(whole("(1 + 2) * 3"), Ok(9));
        assert_eq!(whole("10 - 4 - 3"), Ok(3));
        assert_eq!(whole("100 / 10 / 5"), Ok(2));
        assert_eq!(whole("14 - 3 * 5 / 2 + 8 / 3"), Ok(9));
        assert_eq!(whole("2 ^ 3 ^ 2"), Ok(512)); // zdesna
        assert_eq!(whole("2 * 3 ^ 2"), Ok(18));
        assert_eq!(whole("-(3 - (10 - 4) + 2) + 5"), Ok(6));
    }

    #[test]
    fn sign_in_front_of_a_value() {
        assert_eq!(whole("-7"), Ok(-7));
        assert_eq!(whole("1 - -2"), Ok(3));
        assert_eq!(whole("2 * -3"), Ok(-6));
        assert_eq!(whole("-2 * 3 + 10"), Ok(4));
        assert_eq!(whole("--+-5"), Ok(-5));
        assert_eq!(whole("-2 ^ 2"), Ok(-4));
        assert_eq!(whole("(-2) ^ 2"), Ok(4));
        assert_eq!(real("2 ^ -1 * 4"), Ok(2.0));
        assert_eq!(real("2 ^ -2 ^ 2"), Ok(0.0625)); // 2 ^ -(2 ^ 2)
    }

    #[test]
    fn type_decides_what_division_means() {
        assert_eq!((whole("7 / 2"), real("7 / 2")), (Ok(3), Ok(3.5)));
        assert_eq!((whole("-7 / 2"), real("-7 / 2")), (Ok(-3), Ok(-3.5)));
        assert_eq!(whole("1 / 2 * 2"), Ok(0));
        assert_eq!(whole("2.5"), Err(Kind::BadNumber));
        assert_eq!((real(".5"), real("3.")), (Ok(0.5), Ok(3.0)));
        // Novac u f64: nije tačno 0.3.
        assert!(real("0.1 + 0.2").unwrap() != 0.3);
    }

    #[test]
    fn names() {
        let text = "(red.cena - popust) * količina_2 + popust";
        let formula = Formula::<f64>::parse(text).unwrap();
        let names: Vec<_> = formula.names().collect();
        assert_eq!(names, ["red.cena", "popust", "količina_2", "popust"]);
        let value = |cena| {
            formula.eval(|name| match name {
                "red.cena" => Some(cena),
                "popust" => Some(5.0),
                "količina_2" => Some(2.0),
                _ => None,
            })
        };
        assert_eq!((value(20.0), value(10.0)), (Ok(35.0), Ok(15.0)));
        let missing = formula.eval(|name| (name != "popust").then_some(1.0));
        let (at, kind) = (12, Kind::UnknownName);
        assert_eq!(missing, Err(Problem { at, kind }));
    }

    #[test]
    fn problems_have_a_place() {
        use Kind::*;
        let cases = [
            ("", 0, ExpectedValue),
            ("   ", 0, ExpectedValue),
            ("1 +  ", 3, ExpectedValue),
            ("(1 +", 4, ExpectedValue),
            ("* 2", 0, ExpectedValue),
            ("1 + * 2", 4, ExpectedValue),
            ("()", 1, ExpectedValue),
            ("(1 + )", 5, ExpectedValue),
            ("1 2", 2, ExpectedOperator),
            ("2(3)", 1, ExpectedOperator),
            ("(1)(2)", 3, ExpectedOperator),
            ("2x", 1, ExpectedOperator),
            ("1e5", 1, ExpectedOperator),
            ("3,5", 1, UnknownSymbol(',')),
            ("a = 1", 2, UnknownSymbol('=')),
            ("1 + (2 * (3)", 4, NotClosed),
            ("1)", 1, NotOpened),
            (")", 0, NotOpened),
            ("2 * 1.2.3", 4, BadNumber),
            ("1 + .", 4, BadNumber),
            ("4 - 1 / (2 - 2)", 6, DivisionByZero),
            ("0 - 9 ^ 999", 6, OutOfRange),
            ("0 ^ -1", 2, OutOfRange),
            ("x", 0, UnknownName),
        ];
        for (text, at, kind) in cases {
            let want = Err(Problem { at, kind });
            assert_eq!(evaluate::<f64>(text), want, "{text}");
        }
        assert_eq!(real("(0 - 8) ^ 0.5"), Err(OutOfRange));
    }

    #[test]
    fn whole_numbers_never_wrap_around() {
        assert_eq!(whole("9223372036854775807"), Ok(i64::MAX));
        for text in ["9223372036854775807 + 1", "2 ^ 63", "2 ^ -1"] {
            assert_eq!(whole(text), Err(Kind::OutOfRange), "{text}");
        }
        assert_eq!(whole("9223372036854775808"), Err(Kind::BadNumber));
        let least = "(-9223372036854775807 - 1)";
        assert_eq!(whole(&format!("{least} / -1")), Err(Kind::OutOfRange));
        assert_eq!(whole(&format!("-{least}")), Err(Kind::OutOfRange));
    }

    #[test]
    fn message_points_at_the_place() {
        let text = "širina * (2 +\n)";
        let problem = Formula::<f64>::parse(text).unwrap_err();
        let shown = problem.pointing_at(text);
        let lines: Vec<_> = shown.lines().collect();
        assert_eq!(lines[0], "širina * (2 + )");
        let spaces = " ".repeat(14);
        let message = "^ expected a number, a name or (";
        assert_eq!(lines[1], format!("{spaces}{message}"));
    }

    /// Niti testova imaju stack od 2 MB, koji bi rekurzija ovde prepunila.
    #[test]
    fn hostile_depth_is_harmless() {
        let n = 1_000_000;
        let deep = format!("{}7{}", "(".repeat(n), ")".repeat(n));
        assert_eq!(whole(&deep), Ok(7));
        assert_eq!(whole(&format!("{}7", "-".repeat(n))), Ok(7));
        assert_eq!(whole(&"(".repeat(n)), Err(Kind::ExpectedValue));
        assert_eq!(whole(&format!("1{}", "^1".repeat(n))), Ok(1));
        // Ni vreme ne sme da raste sa kvadratom.
        let signs = format!("{}1{}", "-".repeat(n), "^(1)".repeat(n));
        assert_eq!(whole(&signs), Ok(1));
    }

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }

        /// Slučajna formula, sa vrednošću koja se računa uporedo. Zagrade
        /// su samo gde ih jačina traži. Vraća i jačinu spoljnog operatora.
        fn formula(&mut self, depth: u32) -> (String, Option<i64>, u8) {
            let kind = self.below(8);
            if depth == 0 || kind < 2 {
                let n = self.below(12) as i64;
                return (n.to_string(), Some(n), 9);
            }
            let wrap = |text: String, yes: bool| if yes { format!("({text})") } else { text };
            let (right, b, r) = self.formula(depth - 1);
            if kind == 2 {
                let text = format!("-{}", wrap(right, r < 3));
                return (text, b.and_then(i64::checked_neg), 3);
            }
            let (left, a, l) = self.formula(depth - 1);
            let (sign, op, rank) = [
                ("+", Op::Add, 1),
                ("-", Op::Subtract, 1),
                ("*", Op::Multiply, 2),
                ("/", Op::Divide, 2),
                ("^", Op::Power, 4),
            ][self.below(5) as usize];
            // Jednako jakom treba zagrada sa one strane koja ne ide prva.
            // Minus kao izložilac prolazi i bez nje: 2 ^ -3.
            let left = wrap(left, l < rank || (l == rank && op == Op::Power));
            let right = wrap(right, r < rank && r != 3 || (r == rank && op != Op::Power));
            let space = ["", " "][self.below(2) as usize];
            let value = a.zip(b).and_then(|(a, b)| i64::apply(op, a, b));
            (format!("{left}{space}{sign}{space}{right}"), value, rank)
        }
    }

    #[test]
    fn random_formulas() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for round in 0..50_000 {
            let (text, want, _) = random.formula(round % 6);
            assert_eq!(whole(&text).ok(), want, "{text}");
        }
    }
}
