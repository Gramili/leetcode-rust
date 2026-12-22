/// Izraz: svako pravilo gramatike je jedna varijanta.
#[derive(Debug, PartialEq)]
pub enum Expr {
    /// TerminalExpression: reč, nema ničega ispod.
    Word(String),
    /// NonterminalExpression: ostale drže manje izraze.
    Not(Box<Expr>),
    And(Box<Expr>, Box<Expr>),
    Or(Box<Expr>, Box<Expr>),
}

impl Expr {
    /// Interpret: svaki čvor pita svoju decu. `facts` je Context.
    pub fn eval(&self, facts: &[&str]) -> bool {
        match self {
            Expr::Word(name) => facts.contains(&name.as_str()),
            Expr::Not(inner) => !inner.eval(facts),
            Expr::And(a, b) => a.eval(facts) && b.eval(facts),
            Expr::Or(a, b) => a.eval(facts) || b.eval(facts),
        }
    }

    /// Drugo čitanje istog stabla: pravilo sa svim zagradama.
    pub fn show(&self) -> String {
        match self {
            Expr::Word(name) => name.clone(),
            Expr::Not(inner) => format!("ne {}", inner.show()),
            Expr::And(a, b) => format!("({} i {})", a.show(), b.show()),
            Expr::Or(a, b) => format!("({} ili {})", a.show(), b.show()),
        }
    }
}

/// Od teksta pravi stablo. Svaki nivo prioriteta je jedna metoda:
/// `or` zove `and`, `and` zove `atom`.
struct Parser {
    words: Vec<String>,
    at: usize,
}

impl Parser {
    /// Ako je sledeća reč baš ova, pređi preko nje.
    fn take(&mut self, word: &str) -> bool {
        let hit = self.words.get(self.at).is_some_and(|w| w == word);
        self.at += usize::from(hit);
        hit
    }

    fn or(&mut self) -> Option<Expr> {
        let mut left = self.and()?;
        while self.take("ili") {
            let right = self.and()?;
            left = Expr::Or(Box::new(left), Box::new(right));
        }
        Some(left)
    }

    fn and(&mut self) -> Option<Expr> {
        let mut left = self.atom()?;
        while self.take("i") {
            let right = self.atom()?;
            left = Expr::And(Box::new(left), Box::new(right));
        }
        Some(left)
    }

    fn atom(&mut self) -> Option<Expr> {
        if self.take("ne") {
            return Some(Expr::Not(Box::new(self.atom()?)));
        }
        if self.take("(") {
            // U zagradi počinje ceo izraz, od najnižeg prioriteta.
            let inner = self.or()?;
            return self.take(")").then_some(inner);
        }
        let word = self.words.get(self.at)?;
        if ["i", "ili", ")"].contains(&word.as_str()) {
            return None;
        }
        self.at += 1;
        Some(Expr::Word(word.clone()))
    }
}

/// Neispravno pravilo se odbija ovde, pre nego što ga iko koristi.
pub fn parse(rule: &str) -> Option<Expr> {
    let spaced = rule.replace('(', " ( ").replace(')', " ) ");
    let words = spaced.split_whitespace().map(String::from).collect();
    let mut parser = Parser { words, at: 0 };
    let expr = parser.or()?;
    // Višak reči na kraju znači da pravilo nije ispravno.
    (parser.at == parser.words.len()).then_some(expr)
}
