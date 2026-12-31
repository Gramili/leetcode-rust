pub fn run(n: usize) -> usize {
    let mut v: Vec<usize> = Vec::new();
    let mut trips = 0;
    for len in [n, 1, n, 1] {
        let before = v.capacity();
        v.clear();
        v.extend(1..=len);
        let full = v.capacity();
        v.shrink_to_fit();
        // Svaka promena kapaciteta je jedan zahtev alokatoru.
        trips += usize::from(full != before);
        trips += usize::from(v.capacity() != full);
    }
    trips
}
