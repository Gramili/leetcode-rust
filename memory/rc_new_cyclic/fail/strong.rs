use std::rc::Rc;

pub struct Job {
    pub id: u64,
    // Posao bi držao samog sebe.
    pub me: Rc<Job>,
}

pub fn run(n: u64) -> String {
    let job = Rc::new_cyclic(|me| Job {
        id: n,
        me: me.clone(),
    });
    let strong = Rc::strong_count(&job);
    format!("{} {strong}", job.id)
}
