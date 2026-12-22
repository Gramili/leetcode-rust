//! Putevi ispod dijagonale: stablo se zapiše kao niz koraka, pa se broje.
//! Vreme O(n²), dodatna memorija O(n), i nijedno množenje.

pub fn num_trees(n: i32) -> i32 {
    let n = n as usize;

    // ways[gaps]: na koliko načina obilazak može da izgleda kad je do sada
    // video nodes čvorova i gaps praznih mesta. Pre prvog čvora je jedan.
    let mut ways = vec![0; n + 1];
    ways[0] = 1;

    for nodes in 1..=n {
        // Poslednje viđeno je ili čvor (stari broj, sa jednim čvorom
        // manje) ili prazno mesto (levi sused, već izračunat).
        for gaps in 1..nodes {
            ways[gaps] += ways[gaps - 1];
        }
        // Praznih ne sme biti više od čvorova, jer bi obilazak već bio
        // gotov. Zato na dijagonalu vodi samo jedan smer.
        ways[nodes] = ways[nodes - 1];
    }
    ways[n]
}
