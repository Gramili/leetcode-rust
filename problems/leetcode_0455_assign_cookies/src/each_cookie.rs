//! Svaki kolač, kojim god redom, traži najzahtevnije dete kome je dovoljan.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn find_content_children(g: Vec<i32>, s: Vec<i32>) -> i32 {
    // Deca koja još čekaju.
    let mut waiting = g;
    let mut content = 0;
    for size in s {
        // Od dece kojima je ovaj kolač dovoljan uzima se najzahtevnije:
        // skromnijima će lakše odgovarati i neki drugi kolač.
        let fits = waiting
            .iter()
            .enumerate()
            .filter(|&(_, &need)| need <= size);
        if let Some((child, _)) = fits.max_by_key(|&(_, &need)| need) {
            // Na mesto usluženog dolazi poslednje, bez pomeranja ostalih.
            waiting.swap_remove(child);
            content += 1;
        }
    }
    content
}
