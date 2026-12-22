//! Obrazac: svi čvorovi u jednom nizu, a veza je redni broj.

/// Redni broj foldera u nizu `nodes`. Poseban tip, da se ne pomeša sa
/// veličinom ili nekim drugim brojem.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct NodeId(u32);

/// Veza ka roditelju; koren je nema.
type Link = Option<NodeId>;

struct Folder {
    name: String,
    size: u64,
    // Obe veze su brojevi. Broj nikoga ne drži u životu.
    parent: Link,
    children: Vec<NodeId>,
}

/// Jedini vlasnik svih foldera.
#[derive(Default)]
pub struct Tree {
    nodes: Vec<Folder>,
}

impl Tree {
    /// Nov folder ide na kraj niza, i to mesto je njegov broj.
    pub fn add(&mut self, name: &str, size: u64, parent: Link) -> NodeId {
        let next = u32::try_from(self.nodes.len()).expect("previše foldera");
        let id = NodeId(next);
        self.nodes.push(Folder {
            name: name.to_string(),
            size,
            parent,
            children: Vec::new(),
        });
        if let Some(above) = parent {
            // Prethodna izmena je završena, pa je ova slobodna.
            self.nodes[above.0 as usize].children.push(id);
        }
        id
    }

    /// Broj u folder. Samo ovde se čita niz.
    fn at(&self, id: NodeId) -> &Folder {
        &self.nodes[id.0 as usize]
    }

    /// Putanja od korena do foldera. Čita se odozdo, pa se obrne.
    pub fn path(&self, id: NodeId) -> String {
        let mut names = vec![self.at(id).name.as_str()];
        let mut above = self.at(id).parent;
        while let Some(id) = above {
            names.push(self.at(id).name.as_str());
            // Prepisuje se samo broj; nijedan brojač se ne menja.
            above = self.at(id).parent;
        }
        names.reverse();
        names.join("/")
    }

    /// Veličina foldera zajedno sa svim što je ispod njega.
    pub fn total(&self, id: NodeId) -> u64 {
        let folder = self.at(id);
        let below = folder.children.iter().map(|&child| self.total(child));
        folder.size + below.sum::<u64>()
    }
}

/// Ime, veličina i redni broj roditelja u spisku.
pub type Item<'a> = (&'a str, u64, Option<usize>);

/// Putanja do izabranog foldera i zbir celog stabla.
pub fn run(list: &[Item], pick: usize) -> (String, u64) {
    let mut tree = Tree::default();
    let mut ids: Vec<NodeId> = Vec::new();
    for &(name, size, parent) in list {
        let above = parent.map(|index| ids[index]);
        ids.push(tree.add(name, size, above));
    }
    let answer = (tree.path(ids[pick]), tree.total(ids[0]));
    // Nestaje niz, i sa njim svi folderi. Krugova vlasništva nema.
    drop(tree);
    answer
}
