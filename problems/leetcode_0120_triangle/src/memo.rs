//! Rekurzija sa pamćenjem: zbir od svakog polja do dna samo jednom.
//! Vreme O(n²), memorija O(n²).

pub fn minimum_total(triangle: Vec<Vec<i32>>) -> i32 {
    /// `known` ima isti oblik kao trougao i pamti već nađene zbirove.
    fn best(triangle: &[Vec<i32>], known: &mut [Vec<Option<i32>>], row: usize, col: usize) -> i32 {
        if row == triangle.len() {
            return 0;
        }
        // Na unutrašnje polje se stiže sa dva gornja, pa se drugi put
        // samo pročita gotov broj.
        if let Some(sum) = known[row][col] {
            return sum;
        }
        let left = best(triangle, known, row + 1, col);
        let right = best(triangle, known, row + 1, col + 1);
        let sum = triangle[row][col] + left.min(right);
        // Brojevi smeju da budu negativni, pa nijedan broj ne može da
        // znači "još nije računato". Zato tabela drži Option.
        known[row][col] = Some(sum);
        sum
    }

    let mut known: Vec<Vec<Option<i32>>> =
        triangle.iter().map(|row| vec![None; row.len()]).collect();
    best(&triangle, &mut known, 0, 0)
}
