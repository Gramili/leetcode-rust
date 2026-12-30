//! Binarna pretraga po korenu: kvadrat sredine je manji, veći ili tačan.
//! Vreme O(log n), dodatna memorija O(1).

use std::cmp::Ordering;

pub fn is_perfect_square(num: i32) -> bool {
    // Najveći broj čiji kvadrat staje u i32. Sa njim kao gornjom
    // granicom nijedno množenje ispod ne može da se prelije.
    const LARGEST: i32 = 46_340;

    // Koren, ako postoji, je u delu [low, high]; oba kraja se računaju.
    let (mut low, mut high) = (1, LARGEST.min(num));

    while low <= high {
        let middle = low + (high - low) / 2;
        match (middle * middle).cmp(&num) {
            // Pogodak: koren je ceo broj.
            Ordering::Equal => return true,
            // Sredina je proverena, pa u oba slučaja i ona otpada.
            Ordering::Less => low = middle + 1,
            Ordering::Greater => high = middle - 1,
        }
    }

    // Nijedan kandidat nije ostao: num je između dva kvadrata.
    false
}
