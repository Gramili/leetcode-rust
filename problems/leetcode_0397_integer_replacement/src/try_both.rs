//! Rekurzija koja kod neparnog broja proba oba smera i uzme kraći. Ista
//! pitanja se ponavljaju, pa poziva ima do oko n^0,69.

pub fn integer_replacement(n: i32) -> i32 {
    fn steps(n: i32) -> i32 {
        if n == 1 {
            return 0;
        }
        if n % 2 == 0 {
            // Paran nema izbora: jedan korak, i ostaje polovina.
            return 1 + steps(n / 2);
        }
        // Neparan posle ±1 postane paran, pa sledi polovljenje: dva
        // koraka. (n - 1) / 2 je n / 2, a (n + 1) / 2 je n / 2 + 1. Zato
        // se n + 1 i ne računa, pa ni najveći i32 ne pravi teškoće.
        let down = steps(n / 2);
        let up = steps(n / 2 + 1);
        2 + down.min(up)
    }

    steps(n)
}
