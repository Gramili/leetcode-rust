//! Deca i kolači se urede, pa se kolači nude redom najskromnijem detetu.
//! Vreme O(m + n log n), dodatna memorija O(log n), za m dece i n kolača.

pub fn find_content_children(mut g: Vec<i32>, mut s: Vec<i32>) -> i32 {
    // Dece ima više nego kolača: dovoljno je onoliko najskromnijih koliko
    // je kolača, pa se ostala odvoje pre uređivanja.
    if s.len() < g.len() {
        g.select_nth_unstable(s.len());
        g.truncate(s.len());
    }
    g.sort_unstable();
    s.sort_unstable();
    // Broj zadovoljnih je ujedno i mesto deteta koje je sada na redu.
    let mut content = 0;
    for size in s {
        match g.get(content) {
            // Kolač je dovoljan, pa na red dolazi sledeće dete.
            Some(&need) if need <= size => content += 1,
            // Premali i za najskromnije koje čeka: ne treba nikome.
            Some(_) => {}
            // Više nema dece koja čekaju.
            None => break,
        }
    }
    content as i32
}
