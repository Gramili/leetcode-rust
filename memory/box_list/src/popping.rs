pub struct Node {
    pub val: i32,
    pub next: Option<Box<Node>>,
}

pub fn run(values: &[i32]) -> i32 {
    let mut head = None;
    for &val in values {
        let next = head.take();
        head = Some(Box::new(Node { val, next }));
    }
    let mut last = 0;
    while let Some(mut node) = head {
        last = node.val;
        // Ostatak lanca se prvo iznese, pa čvor nestaje sam.
        head = node.next.take();
    }
    last
}
