//! Rekurzija koja pamti odgovore: svaki stepenik se računa jednom.
//! Vreme O(n), dodatna memorija O(n).

pub fn climb_stairs(n: i32) -> i32 {
    // known[i] je broj načina za i stepenika. Nula znači „još ne znam“,
    // i to je bezbedno jer pravi odgovor nikad nije nula.
    fn ways(i: usize, known: &mut [i32]) -> i32 {
        // Drugi put se isto pitanje samo pročita.
        if known[i] != 0 {
            return known[i];
        }
        // Dok se ovo računa, popune se i svi manji stepenici.
        let total = ways(i - 1, known) + ways(i - 2, known);
        known[i] = total;
        total
    }

    let n = n as usize;
    // Bar dva mesta, da bi polazni slučajevi stali i kad je n = 1.
    let mut known = vec![0; n.max(1) + 1];
    // Polazni slučajevi su već u tabeli, pa ih rekurzija ne ispituje.
    known[0] = 1;
    known[1] = 1;

    ways(n, &mut known)
}
