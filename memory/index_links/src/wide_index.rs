/// Najveći broj znači „nema deteta“.
pub const NONE: usize = usize::MAX;

/// Ključ od 4 bajta i dva mesta u nizu, po 8.
pub struct Node {
    pub key: u32,
    pub left: usize,
    pub right: usize,
}

pub fn insert(tree: &mut Vec<Node>, key: u32) {
    let new = tree.len();
    let (left, right) = (NONE, NONE);
    tree.push(Node { key, left, right });
    let mut at = 0;
    while at != new {
        let node = &mut tree[at];
        let link = if key < node.key {
            &mut node.left
        } else {
            &mut node.right
        };
        // U praznu vezu ide novo mesto, i tu se petlja završava.
        if *link == NONE {
            *link = new;
        }
        at = *link;
    }
}

/// Koliko je čvorova posećeno dok se ključ ne nađe.
pub fn find(tree: &[Node], key: u32) -> usize {
    let (mut at, mut steps) = (0, 0);
    // NONE je van niza, pa `get` ujedno prepoznaje i kraj.
    while let Some(node) = tree.get(at) {
        steps += 1;
        if node.key == key {
            break;
        }
        at = if key < node.key {
            node.left
        } else {
            node.right
        };
    }
    steps
}

/// Ukupno poseta, kad se svaki ključ potraži jednom.
pub fn run(keys: &[u32]) -> usize {
    let mut tree = Vec::with_capacity(keys.len());
    for &key in keys {
        insert(&mut tree, key);
    }
    keys.iter().map(|&key| find(&tree, key)).sum()
}
