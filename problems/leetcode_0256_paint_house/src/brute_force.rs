//! Gruba sila: sva dozvoljena bojenja, kuća po kuća.

/// Za svaku kuću obe boje koje sused nema, i za svaku ceo nastavak.
pub fn min_cost(costs: Vec<Vec<i32>>) -> i32 {
    /// Najjeftinije bojenje ostatka ulice, kad je kuća pre njega `last`.
    fn paint(houses: &[Vec<i32>], last: usize) -> i32 {
        let Some((house, rest)) = houses.split_first() else {
            return 0;
        };
        let allowed = (0..3).filter(|&color| color != last);
        let totals = allowed.map(|color| house[color] + paint(rest, color));
        totals.min().unwrap_or(0)
    }

    // boja 3 ne postoji, pa prva kuća sme da bude bilo koja
    paint(&costs, 3)
}
