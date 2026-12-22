/// Visitor: po jedna metoda za svaku vrstu dela dokumenta.
pub trait Visitor {
    fn heading(&mut self, text: &str);
    fn paragraph(&mut self, text: &str);
    fn quote(&mut self, text: &str);
    fn image(&mut self, text: &str);
}

/// Element: deo dokumenta ume samo da se predstavi posetiocu.
pub trait Block {
    fn accept(&self, visitor: &mut dyn Visitor);
}

pub struct Heading(pub String);
pub struct Paragraph(pub String);
pub struct Quote(pub String);
pub struct Image(pub String);
pub struct Group(pub Vec<Box<dyn Block>>);

impl Block for Heading {
    fn accept(&self, visitor: &mut dyn Visitor) {
        visitor.heading(&self.0);
    }
}

impl Block for Paragraph {
    fn accept(&self, visitor: &mut dyn Visitor) {
        visitor.paragraph(&self.0);
    }
}

impl Block for Quote {
    fn accept(&self, visitor: &mut dyn Visitor) {
        visitor.quote(&self.0);
    }
}

impl Block for Image {
    fn accept(&self, visitor: &mut dyn Visitor) {
        visitor.image(&self.0);
    }
}

/// Obilazak dece je napisan jednom, ovde, a ne u svakoj operaciji.
impl Block for Group {
    fn accept(&self, visitor: &mut dyn Visitor) {
        for item in &self.0 {
            item.accept(visitor);
        }
    }
}

/// ConcreteVisitor: cela jedna operacija, zajedno sa međurezultatom.
#[derive(Default)]
pub struct Words {
    pub count: usize,
}

impl Words {
    fn add(&mut self, text: &str) {
        self.count += text.split_whitespace().count();
    }
}

impl Visitor for Words {
    fn heading(&mut self, text: &str) {
        self.add(text); // naslov
    }
    fn paragraph(&mut self, text: &str) {
        self.add(text); // pasus
    }
    fn quote(&mut self, text: &str) {
        self.add(text); // citat
    }
    // Opis slike se ne čita. To je odluka, i zato je napisana.
    fn image(&mut self, _: &str) {}
}

#[derive(Default)]
pub struct Markdown {
    pub lines: Vec<String>,
}

impl Visitor for Markdown {
    fn heading(&mut self, text: &str) {
        self.lines.push(format!("# {text}"));
    }
    fn paragraph(&mut self, text: &str) {
        self.lines.push(text.to_string());
    }
    fn quote(&mut self, text: &str) {
        self.lines.push(format!("> {text}"));
    }
    fn image(&mut self, text: &str) {
        self.lines.push(format!("![{text}]"));
    }
}

pub fn words(block: &dyn Block) -> usize {
    let mut visitor = Words::default();
    block.accept(&mut visitor);
    visitor.count
}

pub fn markdown(block: &dyn Block) -> Vec<String> {
    let mut visitor = Markdown::default();
    block.accept(&mut visitor);
    visitor.lines
}
