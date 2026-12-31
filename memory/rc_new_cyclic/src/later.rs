use std::cell::RefCell;
use std::rc::{Rc, Weak};

pub struct Job {
    pub id: u64,
    // Prazna dok je neko ne upiše, pa mora da može da se menja.
    pub me: RefCell<Weak<Job>>,
}

impl Job {
    /// Ima samo pogled na sebe, a treba da vrati vlasnika.
    pub fn handle(&self) -> Option<Rc<Job>> {
        self.me.borrow().upgrade()
    }
}

pub fn run(n: u64) -> String {
    let me = RefCell::new(Weak::new());
    let job = Rc::new(Job { id: n, me });
    let early = job.handle().is_none();
    // Tek sada postoji adresa koja može da se upiše.
    *job.me.borrow_mut() = Rc::downgrade(&job);
    let own = job.handle().map_or(0, |found| found.id);
    format!("{early} {own}")
}
