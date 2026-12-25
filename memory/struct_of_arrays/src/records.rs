pub struct Item {
    pub id: u32,
    pub price: u32,
    pub sold: bool,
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
    let mut total = 0;
    for item in &items {
        // Treba 4 bajta, a do sledeće cene ih ima 12.
        total += item.price;
    }
    total
}
