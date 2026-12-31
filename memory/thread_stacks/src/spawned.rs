use std::thread;

pub fn run(mib: usize) -> usize {
    // Isti poziv, samo ga izvršava druga nit.
    let other = thread::spawn(move || descend(mib * 1024));
    other.join().unwrap()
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
