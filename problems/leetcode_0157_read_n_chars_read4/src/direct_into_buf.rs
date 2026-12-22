//! Dok u `buf` staju cela 4 znaka, `read4` piše pravo u njega. Privremeni
//! bafer treba samo za poslednjih 1 do 3 mesta. Vreme O(n), memorija O(1).

pub fn read(mut read4: impl FnMut(&mut [u8; 4]) -> usize, buf: &mut [u8], n: usize) -> usize {
    let mut total = 0;
    while n - total >= 4 {
        // Četiri mesta iz `buf`, viđena kao niz tačne dužine koju read4
        // traži. Provera dužine uvek prolazi, jer je uslov petlje već ista.
        let chunk: &mut [u8; 4] = (&mut buf[total..total + 4]).try_into().unwrap();
        let got = read4(chunk);
        total += got;
        if got < 4 {
            return total;
        }
    }
    // Ostalo je manje od 4 mesta, a read4 može da donese svih 4: višak
    // ne sme da pređe granicu n, pa ide kroz privremeni bafer.
    if total < n {
        let mut buf4 = [0u8; 4];
        let take = read4(&mut buf4).min(n - total);
        buf[total..total + take].copy_from_slice(&buf4[..take]);
        total += take;
    }
    total
}
