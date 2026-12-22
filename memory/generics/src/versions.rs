use std::mem::size_of_val;

// Jedan zapis. T je mesto za tip, koji se zna tek iz poziva.
fn pair_size<T: Copy>(x: T) -> usize {
    let pair = [x, x];
    size_of_val(&pair)
}

pub fn run(n: u64) -> usize {
    // Dva poziva sa dva tipa: prevodilac pravi dve funkcije.
    let a = pair_size(n as u8);
    let b = pair_size(n);
    a + b
}
