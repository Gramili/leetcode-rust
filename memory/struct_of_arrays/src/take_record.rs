pub struct Item {
    pub id: u32,
    pub price: u32,
    pub sold: bool,
}

pub fn run(n: u32) -> String {
    let mut items = Vec::with_capacity(n as usize);
    for id in 1..=n {
        items.push(Item {
            id,
            price: 10 * id,
            sold: id == 1,
        });
    }
    // Izlazi ceo zapis, a na njegovo mesto dolazi poslednji.
    let gone = items.swap_remove(0);
    let now = &items[0];
    format!("{}: {} {} {}", gone.id, now.id, now.price, now.sold)
}
