//! Svaki `read4` puni mali bafer od 4 mesta, a iz njega se u `buf`
//! prepiše onoliko koliko još treba. Vreme O(n), dodatna memorija O(1).

pub fn read(mut read4: impl FnMut(&mut [u8; 4]) -> usize, buf: &mut [u8], n: usize) -> usize {
    let mut buf4 = [0u8; 4];
    let mut total = 0;
    while total < n {
        let got = read4(&mut buf4);
        // Ne više nego što je stiglo, i ne više nego što još fali do n.
        let take = got.min(n - total);
        buf[total..total + take].copy_from_slice(&buf4[..take]);
        total += take;
        // Manje od 4 znaka znači da je fajl potrošen.
        if got < 4 {
            break;
        }
    }
    total
}
