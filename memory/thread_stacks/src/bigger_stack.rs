use std::thread;

pub fn run(mib: usize) -> usize {
    let builder = thread::Builder::new()
        .name("silazak".to_string())
        // Dvaput više nego što bafera ima.
        .stack_size(2 * mib * 1024 * 1024);
    // spawn sada vraća Result: mesta možda nema.
    let other = builder.spawn(move || descend(mib * 1024)).unwrap();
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
