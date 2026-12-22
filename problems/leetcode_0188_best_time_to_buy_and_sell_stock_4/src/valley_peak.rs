//! Doline i vrhovi: najveća zarada se rastavi na nezavisne dobitke, po
//! jedan za svaki rast, i uzme se k najvećih.

/// Vreme O(n), dodatna memorija O(n).
pub fn max_profit(k: i32, prices: Vec<i32>) -> i32 {
    let k = k as usize;
    // par dolina i vrh zauzima dva dana; samo poslednji može jedan
    let pairs = prices.len().div_ceil(2);
    // otvorene trgovine (dolina, vrh), svaka unutar one ispod sebe
    let mut open: Vec<(i32, i32)> = Vec::with_capacity(pairs);
    let mut gains = Vec::with_capacity(pairs);
    let mut days = prices.into_iter().peekable();
    while let Some(mut valley) = days.next() {
        // siđi do dna, pa se popni do vrha
        while let Some(lower) = days.next_if(|&p| p <= valley) {
            valley = lower;
        }
        let mut peak = valley;
        while let Some(higher) = days.next_if(|&p| p >= peak) {
            peak = higher;
        }
        // cena je pala ispod stare doline: ta trgovina je završena
        while let Some((low, high)) = open.pop_if(|last| last.0 >= valley) {
            gains.push(high - low);
        }
        // novi vrh je viši: produži staru trgovinu do njega, a prekid
        // na padu između njih zapiši kao poseban dobitak
        while let Some((low, high)) = open.pop_if(|last| last.1 <= peak) {
            gains.push(high - valley);
            valley = low;
        }
        open.push((valley, peak));
    }
    gains.extend(open.iter().map(|(low, high)| high - low));
    // redosled nije važan, samo koji su među k najvećih
    if k < gains.len() {
        gains.select_nth_unstable_by(k, |a, b| b.cmp(a));
        gains.truncate(k);
    }
    gains.iter().sum()
}
