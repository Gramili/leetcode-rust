//! Svaka vrednost od lower do upper: binarnom pretragom pitaj da li je u
//! nizu, i skupljaj uzastopne kojih nema. Vreme O(R log n), gde je R broj
//! vrednosti u opsegu (do dve milijarde), dodatna memorija O(1).

pub fn find_missing_ranges(nums: Vec<i32>, lower: i32, upper: i32) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Početak rupe koja je sada otvorena, ako je ima.
    let mut start: Option<i32> = None;
    for x in lower..=upper {
        // Niz je uređen, pa je pitanje O(log n).
        let present = nums.binary_search(&x).is_ok();
        match (present, start) {
            // Prva vrednost koje nema otvara rupu.
            (false, None) => start = Some(x),
            // Vrednost postoji: rupa, ako je bila otvorena, ovde se
            // završava jednu vrednost ranije.
            (true, Some(a)) => {
                out.push(vec![a, x - 1]);
                start = None;
            }
            // Rupa se nastavlja, ili nije ni počela.
            _ => {}
        }
    }
    // Rupa koja traje do kraja opsega se zatvara na upper.
    if let Some(a) = start {
        out.push(vec![a, upper]);
    }
    out
}
