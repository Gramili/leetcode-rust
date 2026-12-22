//! Sortiranje umetanjem: svaki element se ubaci među već sortirane levo od njega.
//! Vreme O(n²), a O(n) na već sortiranom nizu; memorija O(1), stabilno.

pub fn sort(v: &mut [i64]) {
    // Sve levo od i je već sortirano; jedan element je to sam po sebi.
    for i in 1..v.len() {
        // Element izvadimo, pa na njegovom mestu ostaje rupa.
        let x = v[i];
        let mut hole = i;
        // Veće elemente pomeramo za jedno mesto udesno, u rupu. Jednake
        // ne diramo, pa ostaju u istom redosledu (stabilnost).
        while hole > 0 && v[hole - 1] > x {
            v[hole] = v[hole - 1];
            hole -= 1;
        }
        // Levo od rupe više nema većeg, pa je ovo pravo mesto.
        v[hole] = x;
    }
}
