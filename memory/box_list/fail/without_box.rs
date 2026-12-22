pub struct Node {
    pub val: i32,
    // Čvor u čvoru u čvoru: veličina nema kraja.
    pub next: Option<Node>,
}

pub fn run(values: &[i32]) -> i32 {
    let node = Node { val: values[0], next: None };
    node.val
}
