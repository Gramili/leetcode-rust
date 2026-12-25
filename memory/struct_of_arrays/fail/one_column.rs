pub struct Item {
    pub id: u32,
    pub price: u32,
    pub sold: bool,
}

fn total(prices: &[u32]) -> u32 {
    prices.iter().sum()
}

pub fn run(n: u32) -> u32 {
    let mut items = Vec::with_capacity(n as usize);
    for id in 1..=n {
        items.push(Item {
            id,
            price: 10 * id,
            sold: id == 1,
        });
    }
    total(&items[..].price)
}
