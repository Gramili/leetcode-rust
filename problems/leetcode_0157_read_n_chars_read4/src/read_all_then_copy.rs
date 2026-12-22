//! Prvo pročitaj ceo fajl u `Vec`, pa prepiši prvih n znakova. Vreme i
//! dodatna memorija O(dužina fajla), bez obzira na to koliko je n.

pub fn read(mut read4: impl FnMut(&mut [u8; 4]) -> usize, buf: &mut [u8], n: usize) -> usize {
    let mut file = Vec::new();
    let mut buf4 = [0u8; 4];
    loop {
        let got = read4(&mut buf4);
        file.extend_from_slice(&buf4[..got]);
        // Kratko čitanje je kraj fajla.
        if got < 4 {
            break;
        }
    }
    // Fajl može da bude i kraći od n.
    let total = file.len().min(n);
    buf[..total].copy_from_slice(&file[..total]);
    total
}
