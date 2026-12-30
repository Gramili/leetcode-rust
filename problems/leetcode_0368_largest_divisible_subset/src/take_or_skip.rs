//! Gruba sila: posle uređivanja prođi kroz svaki lanac deljivih brojeva.
//! Vreme O(2ⁿ), dodatna memorija O(n).

pub fn largest_divisible_subset(mut nums: Vec<i32>) -> Vec<i32> {
    /// Produžava lanac `chain` svakim brojem koji može da dođe posle njega.
    fn extend(rest: &[i32], chain: &mut Vec<i32>, best: &mut Vec<i32>) {
        if chain.len() > best.len() {
            // Prepisuje se samo bolji lanac, u već zauzetu memoriju.
            best.clone_from(chain);
        }
        for (i, &x) in rest.iter().enumerate() {
            // Prazan lanac prima svaki broj. Inače je dovoljno pitati
            // poslednjeg: on je već deljiv svima pre sebe.
            if chain.last().is_none_or(|last| x % last == 0) {
                chain.push(x);
                extend(&rest[i + 1..], chain, best);
                // Vraćanje unazad: mesto je slobodno za sledeći broj.
                chain.pop();
            }
        }
    }

    // Od manjeg ka većem, jer veći broj ne može da deli manji.
    nums.sort_unstable();
    let mut best = Vec::new();
    extend(&nums, &mut Vec::new(), &mut best);
    best
}
