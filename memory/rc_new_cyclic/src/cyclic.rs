use std::rc::{Rc, Weak};

pub struct Job {
    pub id: u64,
    pub me: Weak<Job>,
}

impl Job {
    pub fn new(id: u64) -> Rc<Job> {
        // Mesto je već zauzeto, a posao se tek pravi.
        Rc::new_cyclic(|me| {
            let me = me.clone();
            Job { id, me }
        })
    }

    /// Od pogleda na sebe do novog vlasnika.
    pub fn handle(&self) -> Rc<Job> {
        self.me.upgrade().expect("posao još traje")
    }
}

pub fn run(n: u64) -> String {
    let job = Job::new(n);
    let own = job.handle();
    let strong = Rc::strong_count(&job);
    let weak = Rc::weak_count(&job);
    format!("{} {strong} {weak}", own.id)
}
