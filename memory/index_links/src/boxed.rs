/// Čvor stabla pretrage: levo su manji, desno veći ključevi.
pub struct Node {
    pub key: u32,
    pub left: Tree,
    pub right: Tree,
}

pub type Tree = Option<Box<Node>>;

pub fn insert(root: &mut Tree, key: u32) {
    let mut link = root;
    // Silazi se do prve prazne veze.
    while let Some(node) = link {
        link = if key < node.key {
            &mut node.left
        } else {
            &mut node.right
        };
    }
    let (left, right) = (None, None);
    *link = Some(Box::new(Node { key, left, right }));
}

/// Koliko je čvorova posećeno dok se ključ ne nađe.
pub fn find(root: &Tree, key: u32) -> usize {
    let (mut at, mut steps) = (root, 0);
    while let Some(node) = at {
        steps += 1;
        if node.key == key {
            break;
        }
        // Veza je adresa, 8 bajtova.
        at = if key < node.key {
            &node.left
        } else {
            &node.right
        };
    }
    steps
}

/// Ukupno poseta, kad se svaki ključ potraži jednom.
pub fn run(keys: &[u32]) -> usize {
    let mut tree = None;
    for &key in keys {
        insert(&mut tree, key);
    }
    keys.iter().map(|&key| find(&tree, key)).sum()
}
