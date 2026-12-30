//! Vraćanje unazad: štapić po štapić, od najdužeg, na jednu od četiri strane.
//! Vreme O(4ⁿ), memorija O(n).

/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.
pub fn makesquare(matchsticks: Vec<i32>) -> bool {
    /// `room[i]` je koliko još fali strani i, a `last` je strana na koju
    /// je otišao prethodni štapić.
    fn place(sticks: &[i32], at: usize, room: &mut [i32; 4], last: usize) -> bool {
        // zbir je tačno četiri strane, pa kad su svi smešteni, sve su pune
        let Some(&len) = sticks.get(at) else {
            return true;
        };
        // Jednaki štapići su zamenljivi: dovoljno je da idu redom po
        // stranama, nikad na stranu pre one na kojoj je prethodni.
        let same = at > 0 && sticks[at - 1] == len;
        let from = if same { last } else { 0 };
        for i in from..4 {
            // Ne staje, ili je strana sa istim ostatkom već probana: ista
            // je po svemu što je važno, pa bi i ishod bio isti.
            if room[i] < len || room[from..i].contains(&room[i]) {
                continue;
            }
            room[i] -= len;
            if place(sticks, at + 1, room, i) {
                return true;
            }
            room[i] += len; // povuci izbor
        }
        false
    }

    let total: i32 = matchsticks.iter().sum();
    if total % 4 != 0 {
        return false;
    }
    let mut sticks = matchsticks;
    // dugi prvi: za njih ima najmanje mesta, pa se greška vidi ranije
    sticks.sort_unstable_by(|a, b| b.cmp(a));
    place(&sticks, 0, &mut [total / 4; 4], 0)
}
