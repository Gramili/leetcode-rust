/// Artikal na polici. Polica je uređena po ceni, od najniže.
pub struct Item {
    pub name: String,
    pub price: u32,
}

/// Jedan tip za dva lanca: ili ovaj ili onaj.
pub enum Either<A, B> {
    Up(A),
    Down(B),
}

impl<T, A, B> Iterator for Either<A, B>
where
    A: Iterator<Item = T>,
    B: Iterator<Item = T>,
{
    type Item = T;

    // Koji je lanac unutra, pita se pri svakom pozivu.
    fn next(&mut self) -> Option<T> {
        match self {
            Either::Up(chain) => chain.next(),
            Either::Down(chain) => chain.next(),
        }
    }
}

/// Artikli jeftiniji od `limit`, u traženom smeru.
pub fn cheap(
    shelf: &[Item],
    limit: u32, // sama granica ne prolazi
    down: bool,
) -> impl Iterator<Item = &Item> {
    let items = shelf.iter().filter(move |item| item.price < limit);
    if down {
        Either::Down(items.rev())
    } else {
        Either::Up(items)
    }
}

/// Ponuda: sa svake police prva dva artikla u traženom smeru.
pub fn offer(shelves: &[Vec<Item>], limit: u32, down: bool) -> Vec<&str> {
    let mut out = Vec::new();
    for shelf in shelves {
        let items = cheap(shelf, limit, down);
        out.extend(items.take(2).map(|item| item.name.as_str()));
    }
    out
}
