//! Obilazak foldera bez rekurzije: iterator sam čuva stek, pa klijent sme
//! da stane, da preskoči ili da vodi dva obilaska odjednom.

/// Aggregate: folder ili fajl. Fajl nema decu.
struct Node {
    name: &'static str,
    size: u32,
    children: Vec<Node>,
}

fn file(name: &'static str, size: u32) -> Node {
    Node {
        name,
        size,
        children: Vec::new(),
    }
}

fn folder(name: &'static str, children: Vec<Node>) -> Node {
    Node {
        name,
        size: 0,
        children,
    }
}

impl Node {
    fn walk(&self) -> Walk<'_> {
        Walk {
            stack: vec![(0, self)],
        }
    }
}

/// ConcreteIterator: na steku je ono što tek treba posetiti.
struct Walk<'a> {
    stack: Vec<(usize, &'a Node)>,
}

impl<'a> Iterator for Walk<'a> {
    type Item = (usize, &'a Node);

    fn next(&mut self) -> Option<Self::Item> {
        let (depth, node) = self.stack.pop()?;
        // Obrnuto, da prvo dete bude na vrhu steka.
        for child in node.children.iter().rev() {
            self.stack.push((depth + 1, child));
        }
        Some((depth, node))
    }
}

fn main() {
    let root = folder(
        "projekat",
        vec![
            folder("src", vec![file("main.rs", 40), file("lib.rs", 90)]),
            file("todo.md", 5),
        ],
    );
    // Prvi klijent: ispis sa uvlačenjem.
    for (depth, node) in root.walk() {
        println!("{}{}", "- ".repeat(depth), node.name);
    }
    // Drugi klijent: ista klasa obilaska, a drugo pitanje.
    let total: u32 = root.walk().map(|(_, n)| n.size).sum();
    println!("ukupno {total}");
    // Treći: staje kod prvog pogotka i ostatak ne obilazi.
    let big = root.walk().find(|(_, n)| n.size > 30);
    println!("prvi veliki: {}", big.map_or("nema", |(_, n)| n.name));
}
