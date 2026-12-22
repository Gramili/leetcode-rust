use std::sync::mpsc;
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
    let (tx, rx) = mpsc::channel();
    let mut workers = Vec::new();
    for group in groups {
        // Svaki radnik dobija svog pošiljaoca.
        let tx = tx.clone();
        let convert = convert.clone();
        workers.push(thread::spawn(move || {
            for job in group {
                let size = convert(&job);
                // Slanje ne uspe samo kad primaoca više nema.
                if tx.send((job.name, size)).is_err() {
                    return;
                }
            }
        }));
    }
    // Bez ovoga bi petlja ispod čekala i nas same, zauvek.
    drop(tx);
    // Kraj petlje je kad nestane poslednji pošiljalac.
    for (name, size) in rx {
        show(name, size);
    }
    // Radnik koji pukne samo ućuti, pa se ishod pita ovde.
    for worker in workers {
        worker.join().expect("radnik je pukao");
    }
}
