//! Sito po blokovima: isti posao, ali uvek u istih 32 KB memorije.

/// Precrtava blok po blok, i pamti dokle je stigao svaki prost broj.
pub fn count_primes(n: i32) -> i32 {
    // blok staje u najbržu memoriju procesora i pokriva 65.536 brojeva
    const BLOCK: usize = 1 << 15;
    if n < 3 {
        return 0;
    }
    let n = n as usize;
    // mesto i je broj 2i + 1
    let half = n / 2;
    let mut crossed = vec![false; BLOCK.min(half)];

    // Prvi blok je obično sito. Koren iz n je mnogo manji od bloka, pa
    // se tu nađu svi prosti brojevi kojima se precrtava.
    let mut marks = Vec::new();
    let mut p = 3;
    while p * p < n {
        if !crossed[p / 2] {
            let mut at = p * p / 2;
            while at < crossed.len() {
                crossed[at] = true;
                at += p;
            }
            // `at` je prvi umnožak iza bloka: odatle se nastavlja
            marks.push((p, at));
        }
        p += 2;
    }
    // mesto 0 je broj 1, i broji se umesto broja 2
    let mut count = crossed.iter().filter(|&&gone| !gone).count();

    for start in (BLOCK..half).step_by(BLOCK) {
        // ista memorija za svaki blok; poslednji ume da bude kraći
        let block = &mut crossed[..BLOCK.min(half - start)];
        block.fill(false);
        for (p, next) in &mut marks {
            // mesto u bloku; u promenljivoj, da se ne upisuje u marks
            // posle svakog precrtavanja
            let mut at = *next - start;
            while at < block.len() {
                block[at] = true;
                at += *p;
            }
            *next = start + at;
        }
        count += block.iter().filter(|&&gone| !gone).count();
    }
    count as i32
}
