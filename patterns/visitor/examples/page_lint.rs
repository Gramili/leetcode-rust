//! Pravila za veb stranicu: posetilac sa gotovim obilaskom. Pravilo piše
//! samo ono što ga zanima, a u ostatak stabla ulazi samo.

/// Element: čvorovi stranice.
enum Node {
    Section(Vec<Node>),
    Heading(u8, &'static str),
    Image { alt: &'static str },
    Link(Vec<Node>),
}

/// Visitor: svaka metoda ima podrazumevano „idi dalje“.
trait Visit {
    fn section(&mut self, children: &[Node]) {
        walk(self, children);
    }
    fn heading(&mut self, _level: u8, _text: &str) {}
    fn image(&mut self, _alt: &str) {}
    fn link(&mut self, children: &[Node]) {
        walk(self, children);
    }
}

/// Obilazak je napisan jednom, van svih pravila.
fn walk<V: Visit + ?Sized>(visitor: &mut V, nodes: &[Node]) {
    for node in nodes {
        match node {
            Node::Section(children) => visitor.section(children),
            Node::Heading(level, text) => visitor.heading(*level, text),
            Node::Image { alt } => visitor.image(alt),
            Node::Link(children) => visitor.link(children),
        }
    }
}

/// ConcreteVisitor: naslov ne sme da preskoči nivo (h2 pa h4).
struct Levels {
    last: u8,
    problems: Vec<String>,
}

impl Visit for Levels {
    fn heading(&mut self, level: u8, text: &str) {
        if level > self.last + 1 {
            let from = self.last;
            self.problems.push(format!("{text}: h{from} pa h{level}"));
        }
        self.last = level;
    }
}

/// ConcreteVisitor: slika bez opisa je greška samo unutar veze.
#[derive(Default)]
struct LinkText {
    inside: bool,
    problems: usize,
}

impl Visit for LinkText {
    fn link(&mut self, children: &[Node]) {
        // Zapamti gde smo, obiđi decu, pa vrati kako je bilo.
        let before = std::mem::replace(&mut self.inside, true);
        walk(self, children);
        self.inside = before;
    }
    fn image(&mut self, alt: &str) {
        if self.inside && alt.is_empty() {
            self.problems += 1;
        }
    }
}

fn main() {
    let page = [
        Node::Heading(1, "Pite"),
        Node::Image { alt: "" }, // ukras, van veze
        Node::Section(vec![
            Node::Heading(3, "Sa sirom"),
            Node::Link(vec![Node::Image { alt: "" }]),
        ]),
    ];
    let mut levels = Levels {
        last: 0,
        problems: Vec::new(),
    };
    walk(&mut levels, &page);
    println!("naslovi: {:?}", levels.problems);

    let mut links = LinkText::default();
    walk(&mut links, &page);
    println!("veza bez teksta: {}", links.problems);
}
