//! Rekurzija po definiciji: poslednji skok je bio od 1 ili od 2 stepenika.
//! Vreme O(1,6ⁿ), dodatna memorija O(n) za stack poziva.

pub fn climb_stairs(n: i32) -> i32 {
    // Unutrašnja funkcija poziva samu sebe po imenu, pa ceo kod radi i
    // kad se prekopira u LeetCode, gde je spoljašnja deo tipa Solution.
    fn ways(n: i32) -> i32 {
        // Za 0 stepenika postoji jedan način: ne pomerati se. Za 1
        // takođe jedan. Bez oba slučaja bi poziv za 1 otišao na -1.
        if n <= 1 {
            return 1;
        }

        // Na stepenik n se stiže ili sa prethodnog, ili sa onog pre
        // njega. To su različiti načini, jer im je poslednji skok
        // različit, pa se samo saberu.
        ways(n - 1) + ways(n - 2)
    }

    ways(n)
}
