use std::num::NonZeroU32;

/// Koren je na mestu 0 i ničije je dete. Zato 0 ne može da bude veza,
/// pa `None` dobija baš taj zapis, bez dodatnog mesta.
pub type Link = Option<NonZeroU32>;

pub struct Node {
    pub key: u32,
    pub left: Link,
    pub right: Link,
}

pub fn insert(tree: &mut Vec<Node>, key: u32) {
    let new = u32::try_from(tree.len()).expect("previše čvorova");
    let (left, right) = (None, None);
    tree.push(Node { key, left, right });
    let mut at = 0;
    while at != new {
        let node = &mut tree[at as usize];
        let link = if key < node.key {
            &mut node.left
        } else {
            &mut node.right
        };
        // Prazna veza postaje novo mesto; puna vodi dalje.
        *link = link.or(NonZeroU32::new(new));
        at = link.map_or(new, NonZeroU32::get);
    }
}

/// Koliko je čvorova posećeno dok se ključ ne nađe.
pub fn find(tree: &[Node], key: u32) -> usize {
    let (mut next, mut steps) = (tree.first(), 0);
    while let Some(node) = next {
        steps += 1;
        if node.key == key {
            break;
        }
        let link = if key < node.key {
            node.left
        } else {
            node.right
        };
        // Bez provere da li deteta ima, ovo se ne bi prevelo.
        next = link.map(|i| &tree[i.get() as usize]);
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
