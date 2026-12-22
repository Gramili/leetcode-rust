//! Pretraga u dubinu sa tri boje, rekurzivno. Čvor se zapisuje kad je
//! završen, a obrnut zapis je traženi redosled. Vreme O(V + E), memorija
//! O(V), ali na stack-u programa, koji je mali.

/// Za svaki čvor spisak čvorova u koje iz njega vodi strelica.
pub type Graph = [Vec<usize>];
/// Svi čvorovi, tako da svaka strelica ide sleva udesno.
pub type Order = Vec<usize>;
/// Čvorovi kruga: iz svakog strelica u sledeći, iz poslednjeg u prvi.
pub type Cycle = Vec<usize>;

#[derive(Clone, Copy, PartialEq)]
enum Color {
    New,    // još nismo ušli
    OnPath, // ušli smo, a nismo izašli: deo puta kojim se sada ide
    Done,   // izašli smo, i sve iza njega je pregledano
}

struct Walk<'a> {
    graph: &'a Graph,
    color: Vec<Color>,
    path: Vec<usize>,
    finished: Vec<usize>,
}

impl Walk<'_> {
    fn visit(&mut self, u: usize) -> Result<(), Cycle> {
        self.color[u] = Color::OnPath;
        self.path.push(u);
        // Kopija reference: petlja tako ne drži pozajmljen ceo self.
        let graph = self.graph;
        for &v in &graph[u] {
            match self.color[v] {
                // Znak pitanja prosleđuje nađeni krug kroz sve pozive.
                Color::New => self.visit(v)?,
                // Od v se stiglo do u, a sada i od u do v.
                Color::OnPath => {
                    let before = self.path.iter().take_while(|&&x| x != v);
                    return Err(self.path[before.count()..].to_vec());
                }
                // Iz v se do u ne stiže: videlo bi se dok je v bio na putu.
                Color::Done => {}
            }
        }
        // Svi u koje u vodi su završeni, dakle već zapisani pre njega.
        self.path.pop();
        self.color[u] = Color::Done;
        self.finished.push(u);
        Ok(())
    }
}

pub fn order(graph: &Graph) -> Result<Order, Cycle> {
    let n = graph.len();
    let mut walk = Walk {
        graph,
        color: vec![Color::New; n],
        path: Vec::new(),
        finished: Vec::with_capacity(n),
    };
    // Iz jednog čvora se ne mora stići u sve, pa krećemo iz svakog.
    for root in 0..n {
        if walk.color[root] == Color::New {
            walk.visit(root)?;
        }
    }
    // Prvi završen ide na kraj.
    walk.finished.reverse();
    Ok(walk.finished)
}
