use std::sync::{Arc, Mutex};
use std::thread;

/// Dokument koji se pretvara, i njegov broj strana.
pub struct Job {
    pub name: char,
    pub pages: u32,
}

/// Svaka grupa dokumenata ide u svoju nit. `convert` je spor posao,
/// a `show` u glavnoj niti prikazuje gotove.
pub fn run<C, S>(groups: Vec<Vec<Job>>, convert: C, mut show: S)
where
    C: Fn(&Job) -> u32 + Clone + Send + 'static,
    S: FnMut(char, u32),
{
    let done = Arc::new(Mutex::new(Vec::new()));
    let mut workers = Vec::new();
    for group in groups {
        let done = Arc::clone(&done);
        let convert = convert.clone();
        workers.push(thread::spawn(move || {
            for job in group {
                let name = job.name;
                // Prvo se zaključa, pa se tek onda računa argument.
                done.lock().unwrap().push((name, convert(&job)));
            }
        }));
    }
    for worker in workers {
        worker.join().expect("radnik je pukao");
    }
    // Svi su gotovi, pa je brava slobodna.
    for &(name, size) in done.lock().unwrap().iter() {
        show(name, size);
    }
}
