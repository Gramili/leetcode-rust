// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "building": "pub struct Node {\n    pub val: i32,\n    pub next: Option<Box<Node>>,\n}\n\npub fn run(values: &[i32]) -> i32 {\n    let mut head = None;\n    for &val in values {\n        let next = head.take();\n        // Nov čvor drži stari lanac, a head drži nov čvor.\n        head = Some(Box::new(Node { val, next }));\n    }\n    let mut sum = 0;\n    let mut at = &head;\n    while let Some(node) = at {\n        sum += node.val;\n        at = &node.next;\n    }\n    sum\n}\n",
  "popping": "pub struct Node {\n    pub val: i32,\n    pub next: Option<Box<Node>>,\n}\n\npub fn run(values: &[i32]) -> i32 {\n    let mut head = None;\n    for &val in values {\n        let next = head.take();\n        head = Some(Box::new(Node { val, next }));\n    }\n    let mut last = 0;\n    while let Some(mut node) = head {\n        last = node.val;\n        // Ostatak lanca se prvo iznese, pa čvor nestaje sam.\n        head = node.next.take();\n    }\n    last\n}\n",
  "without_box": "pub struct Node {\n    pub val: i32,\n    // Čvor u čvoru u čvoru: veličina nema kraja.\n    pub next: Option<Node>,\n}\n\npub fn run(values: &[i32]) -> i32 {\n    let node = Node { val: values[0], next: None };\n    node.val\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let values = [3, 7, 5];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&values);\n\n    println!(\"{values:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
