pub struct Node {
    pub val: i32,
    pub next: Option<Box<Node>>,
}

pub fn run(values: &[i32]) -> i32 {
    let mut head = None;
    for &val in values {
        let next = head.take();
        // Nov čvor drži stari lanac, a head drži nov čvor.
        head = Some(Box::new(Node { val, next }));
    }
    let mut sum = 0;
    let mut at = &head;
    while let Some(node) = at {
        sum += node.val;
        at = &node.next;
    }
    sum
}
