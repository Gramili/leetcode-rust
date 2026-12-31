use std::thread;

pub fn run(mib: usize) -> usize {
    // Svaka nit silazi po 1024 nivoa, na svom stack-u.
    let start = |_| thread::spawn(|| descend(1024));
    let workers: Vec<_> = (0..mib).map(start).collect();
    workers.into_iter().map(|w| w.join().unwrap()).sum()
}

/// Silazi `level` nivoa, i na svakom drži bafer od 1 KiB.
fn descend(level: usize) -> usize {
    if level == 0 {
        return 0;
    }
    let buf = [1u8; 1024];
    let below = descend(level - 1);
    // Bafer treba i posle poziva, pa okvir čeka ceo.
    below + usize::from(buf[level % 1024])
}
