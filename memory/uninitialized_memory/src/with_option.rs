pub fn run(n: usize) -> usize {
    let len = n.min(3);
    // Ovde je svako mesto upisano od početka: piše None.
    let mut slots = [const { None::<String> }; 3];
    for (i, slot) in slots[..len].iter_mut().enumerate() {
        *slot = Some("ab".repeat(i + 1));
    }
    // flatten preskače None, pa len više nije potreban.
    slots.iter().flatten().map(|s| s.len()).sum()
}
