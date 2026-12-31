// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "boxed": "/// Čvor stabla pretrage: levo su manji, desno veći ključevi.\npub struct Node {\n    pub key: u32,\n    pub left: Tree,\n    pub right: Tree,\n}\n\npub type Tree = Option<Box<Node>>;\n\npub fn insert(root: &mut Tree, key: u32) {\n    let mut link = root;\n    // Silazi se do prve prazne veze.\n    while let Some(node) = link {\n        link = if key < node.key {\n            &mut node.left\n        } else {\n            &mut node.right\n        };\n    }\n    let (left, right) = (None, None);\n    *link = Some(Box::new(Node { key, left, right }));\n}\n\n/// Koliko je čvorova posećeno dok se ključ ne nađe.\npub fn find(root: &Tree, key: u32) -> usize {\n    let (mut at, mut steps) = (root, 0);\n    while let Some(node) = at {\n        steps += 1;\n        if node.key == key {\n            break;\n        }\n        // Veza je adresa, 8 bajtova.\n        at = if key < node.key {\n            &node.left\n        } else {\n            &node.right\n        };\n    }\n    steps\n}\n\n/// Ukupno poseta, kad se svaki ključ potraži jednom.\npub fn run(keys: &[u32]) -> usize {\n    let mut tree = None;\n    for &key in keys {\n        insert(&mut tree, key);\n    }\n    keys.iter().map(|&key| find(&tree, key)).sum()\n}\n",
  "nonzero": "use std::num::NonZeroU32;\n\n/// Koren je na mestu 0 i ničije je dete. Zato 0 ne može da bude veza,\n/// pa `None` dobija baš taj zapis, bez dodatnog mesta.\npub type Link = Option<NonZeroU32>;\n\npub struct Node {\n    pub key: u32,\n    pub left: Link,\n    pub right: Link,\n}\n\npub fn insert(tree: &mut Vec<Node>, key: u32) {\n    let new = u32::try_from(tree.len()).expect(\"previše čvorova\");\n    let (left, right) = (None, None);\n    tree.push(Node { key, left, right });\n    let mut at = 0;\n    while at != new {\n        let node = &mut tree[at as usize];\n        let link = if key < node.key {\n            &mut node.left\n        } else {\n            &mut node.right\n        };\n        // Prazna veza postaje novo mesto; puna vodi dalje.\n        *link = link.or(NonZeroU32::new(new));\n        at = link.map_or(new, NonZeroU32::get);\n    }\n}\n\n/// Koliko je čvorova posećeno dok se ključ ne nađe.\npub fn find(tree: &[Node], key: u32) -> usize {\n    let (mut next, mut steps) = (tree.first(), 0);\n    while let Some(node) = next {\n        steps += 1;\n        if node.key == key {\n            break;\n        }\n        let link = if key < node.key {\n            node.left\n        } else {\n            node.right\n        };\n        // Bez provere da li deteta ima, ovo se ne bi prevelo.\n        next = link.map(|i| &tree[i.get() as usize]);\n    }\n    steps\n}\n\n/// Ukupno poseta, kad se svaki ključ potraži jednom.\npub fn run(keys: &[u32]) -> usize {\n    let mut tree = Vec::with_capacity(keys.len());\n    for &key in keys {\n        insert(&mut tree, key);\n    }\n    keys.iter().map(|&key| find(&tree, key)).sum()\n}\n",
  "small_index": "/// Najveći broj znači „nema deteta“.\npub const NONE: u32 = u32::MAX;\n\n/// Tri broja po 4 bajta.\npub struct Node {\n    pub key: u32,\n    pub left: u32,\n    pub right: u32,\n}\n\npub fn insert(tree: &mut Vec<Node>, key: u32) {\n    // Više čvorova nego što u32 broji: bolje pasti nego odseći.\n    assert!(tree.len() < NONE as usize, \"previše čvorova\");\n    let new = tree.len() as u32;\n    let (left, right) = (NONE, NONE);\n    tree.push(Node { key, left, right });\n    let mut at = 0;\n    while at != new {\n        let node = &mut tree[at as usize];\n        let link = if key < node.key {\n            &mut node.left\n        } else {\n            &mut node.right\n        };\n        // U praznu vezu ide novo mesto, i tu se petlja završava.\n        if *link == NONE {\n            *link = new;\n        }\n        at = *link;\n    }\n}\n\n/// Koliko je čvorova posećeno dok se ključ ne nađe.\npub fn find(tree: &[Node], key: u32) -> usize {\n    let (mut at, mut steps) = (0, 0);\n    // NONE je van niza, pa `get` ujedno prepoznaje i kraj.\n    while let Some(node) = tree.get(at as usize) {\n        steps += 1;\n        if node.key == key {\n            break;\n        }\n        at = if key < node.key {\n            node.left\n        } else {\n            node.right\n        };\n    }\n    steps\n}\n\n/// Ukupno poseta, kad se svaki ključ potraži jednom.\npub fn run(keys: &[u32]) -> usize {\n    let mut tree = Vec::with_capacity(keys.len());\n    for &key in keys {\n        insert(&mut tree, key);\n    }\n    keys.iter().map(|&key| find(&tree, key)).sum()\n}\n",
  "wide_index": "/// Najveći broj znači „nema deteta“.\npub const NONE: usize = usize::MAX;\n\n/// Ključ od 4 bajta i dva mesta u nizu, po 8.\npub struct Node {\n    pub key: u32,\n    pub left: usize,\n    pub right: usize,\n}\n\npub fn insert(tree: &mut Vec<Node>, key: u32) {\n    let new = tree.len();\n    let (left, right) = (NONE, NONE);\n    tree.push(Node { key, left, right });\n    let mut at = 0;\n    while at != new {\n        let node = &mut tree[at];\n        let link = if key < node.key {\n            &mut node.left\n        } else {\n            &mut node.right\n        };\n        // U praznu vezu ide novo mesto, i tu se petlja završava.\n        if *link == NONE {\n            *link = new;\n        }\n        at = *link;\n    }\n}\n\n/// Koliko je čvorova posećeno dok se ključ ne nađe.\npub fn find(tree: &[Node], key: u32) -> usize {\n    let (mut at, mut steps) = (0, 0);\n    // NONE je van niza, pa `get` ujedno prepoznaje i kraj.\n    while let Some(node) = tree.get(at) {\n        steps += 1;\n        if node.key == key {\n            break;\n        }\n        at = if key < node.key {\n            node.left\n        } else {\n            node.right\n        };\n    }\n    steps\n}\n\n/// Ukupno poseta, kad se svaki ključ potraži jednom.\npub fn run(keys: &[u32]) -> usize {\n    let mut tree = Vec::with_capacity(keys.len());\n    for &key in keys {\n        insert(&mut tree, key);\n    }\n    keys.iter().map(|&key| find(&tree, key)).sum()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let values = [50, 20, 80, 10, 30];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&values);\n\n    println!(\"{values:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {
  "stablo": [
   {
    "n": 256,
    "boxed": 47.9,
    "wide_index": 52.2,
    "small_index": 54,
    "nonzero": 49.3,
    "scattered": 48.3,
    "small_spread": 52.3
   },
   {
    "n": 2048,
    "boxed": 66,
    "wide_index": 70.9,
    "small_index": 71.7,
    "nonzero": 64.5,
    "scattered": 71.5,
    "small_spread": 74.1
   },
   {
    "n": 16384,
    "boxed": 134.3,
    "wide_index": 125.4,
    "small_index": 115.6,
    "nonzero": 101.6,
    "scattered": 159.3,
    "small_spread": 145.7
   },
   {
    "n": 131072,
    "boxed": 206.9,
    "wide_index": 217.2,
    "small_index": 183.5,
    "nonzero": 165.6,
    "scattered": 294.9,
    "small_spread": 223.4
   },
   {
    "n": 524288,
    "boxed": 439.3,
    "wide_index": 306.9,
    "small_index": 242.7,
    "nonzero": 227,
    "scattered": 590.5,
    "small_spread": 405.4
   }
  ]
 },
 "concepts": []
};
