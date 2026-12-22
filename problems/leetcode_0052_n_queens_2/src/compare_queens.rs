//! Dama po dama; svaka se poredi sa svima koje su već na tabli.
//! Vreme O(n² · n!), dodatna memorija O(n).

pub fn total_n_queens(n: i32) -> i32 {
    /// Na koliko načina mogu da se popune preostali redovi?
    fn count(n: usize, queens: &mut Vec<usize>) -> i32 {
        let row = queens.len();
        if row == n {
            return 1; // sve dame su postavljene: jedan raspored
        }
        let mut total = 0;
        for col in 0..n {
            let safe = queens.iter().enumerate().all(|(up, &other)| {
                let gap = other.abs_diff(col);
                // Ista kolona, ili razmak kolona jednak razmaku redova.
                gap != 0 && gap != row - up
            });
            if safe {
                queens.push(col);
                total += count(n, queens);
                queens.pop(); // skloni damu
            }
        }
        total
    }

    count(n as usize, &mut Vec::new())
}
