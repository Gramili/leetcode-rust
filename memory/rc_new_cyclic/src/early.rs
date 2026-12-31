use std::rc::{Rc, Weak};

pub struct Job {
    pub id: u64,
    pub me: Weak<Job>,
}

type Queue = Vec<Rc<Job>>;

fn enlist(id: u64, queue: &mut Queue) -> Rc<Job> {
    Rc::new_cyclic(|me| {
        // Posao bi da stane u red dok se još pravi.
        let own = me.upgrade().unwrap();
        queue.push(own);
        Job { id, me: me.clone() }
    })
}

pub fn run(n: u64) -> String {
    let mut queue = Queue::new();
    let job = enlist(n, &mut queue);
    format!("{} {}", job.id, queue.len())
}
