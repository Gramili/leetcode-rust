pub struct Items {
    pub id: Vec<u32>,
    pub price: Vec<u32>,
    pub sold: Vec<bool>,
}

pub fn run(n: u32) -> u32 {
    let items = Items {
        id: (1..=n).collect(),
        price: (1..=n).map(|id| 10 * id).collect(),
        sold: (1..=n).map(|id| id == 1).collect(),
    };
    let mut total = 0;
    for price in &items.price {
        // Sledeća cena je odmah iza ove.
        total += price;
    }
    total
}
