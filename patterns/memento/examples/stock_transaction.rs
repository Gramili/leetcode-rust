//! Sve ili ništa: pre niza izmena uzme se snimak zaliha, a prva greška ga
//! vraća, pa se pola porudžbine nikad ne vidi.
use std::collections::BTreeMap;

/// Originator: zalihe. Ovde je snimak običan `Clone` celog stanja.
#[derive(Clone, Debug)]
struct Stock {
    items: BTreeMap<&'static str, u32>,
}

impl Stock {
    fn take(&mut self, name: &str, n: u32) -> Result<(), String> {
        let have = self.items.get_mut(name).ok_or(format!("nema: {name}"))?;
        *have = have.checked_sub(n).ok_or(format!("premalo: {name}"))?;
        Ok(())
    }
}

/// Caretaker: uzme snimak, pusti posao i odluči da li ga vraća.
fn transaction<T: Clone, R, E>(
    state: &mut T,
    work: impl FnOnce(&mut T) -> Result<R, E>,
) -> Result<R, E> {
    let before = state.clone();
    let result = work(state);
    if result.is_err() {
        // Stanje na pola posla se odbacuje, celo odjednom.
        *state = before;
    }
    result
}

fn order(stock: &mut Stock, lines: &[(&str, u32)]) -> Result<(), String> {
    for (name, n) in lines {
        stock.take(name, *n)?; // izlazi usred spiska
    }
    Ok(())
}

fn main() {
    let items = BTreeMap::from([("čaša", 10), ("tanjir", 4)]);
    let mut stock = Stock { items };
    let small = [("čaša", 2), ("tanjir", 1)];
    let large = [("čaša", 6), ("tanjir", 9)];

    let r = transaction(&mut stock, |s| order(s, &small));
    println!("{r:?} {:?}", stock.items);
    let r = transaction(&mut stock, |s| order(s, &large));
    println!("{r:?} {:?}", stock.items);

    // Isto bez snimka: čaše su skinute, a porudžbina odbijena.
    let r = order(&mut stock, &large);
    println!("bez snimka: {r:?} {:?}", stock.items);
}
