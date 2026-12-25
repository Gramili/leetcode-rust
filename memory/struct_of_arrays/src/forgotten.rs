pub struct Items {
    pub id: Vec<u32>,
    pub price: Vec<u32>,
    pub sold: Vec<bool>,
}

pub fn run(n: u32) -> String {
    let mut items = Items {
        id: (1..=n).collect(),
        price: (1..=n).map(|id| 10 * id).collect(),
        sold: (1..=n).map(|id| id == 1).collect(),
    };
    let gone = items.id.swap_remove(0);
    items.price.swap_remove(0);
    // Treća kolona je zaboravljena, i niko se ne buni.
    let (id, price) = (items.id[0], items.price[0]);
    let sold = items.sold[0];
    format!("{gone}: {id} {price} {sold}")
}
