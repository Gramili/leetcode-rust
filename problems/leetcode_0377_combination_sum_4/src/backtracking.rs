//! Vraćanje unazad: svaki raspored se napravi, pa izbroji jedan po jedan.

/// Poziva je bar koliko i rasporeda, a njih ume da bude dve milijarde.
pub fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {
    fn count(nums: &[i32], rest: i32) -> i32 {
        // Zbir je pogođen, i to je jedan gotov raspored.
        if rest == 0 {
            return 1;
        }
        let mut total = 0;
        for &x in nums {
            // Uvek se kreće od prvog broja, pa su 1, 3 i 3, 1 različiti.
            if x <= rest {
                total += count(nums, rest - x);
            }
        }
        total
    }

    count(&nums, target)
}
