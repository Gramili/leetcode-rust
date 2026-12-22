//! Posle uređivanja jednaki stoje jedan do drugog.

pub fn contains_duplicate(mut nums: Vec<i32>) -> bool {
    // Redosled jednakih nije bitan, pa je dovoljno nestabilno uređivanje,
    // koje radi na mestu.
    nums.sort_unstable();
    // Dovoljno je pogledati susede: između dva jednaka ne može da stoji
    // ništa drugačije.
    nums.windows(2).any(|pair| pair[0] == pair[1])
}
