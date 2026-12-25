pub fn run(n: usize) -> usize {
    let mut sum = 0;
    for len in [n, 1, n] {
        // Nov niz u svakom krugu, i nov blok na heap-u.
        let v: Vec<usize> = (1..=len).collect();
        sum += v.iter().sum::<usize>();
    }
    sum
}
