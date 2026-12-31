/// Artikal na polici. Polica je uređena po ceni, od najniže.
pub struct Item {
    pub name: String,
    pub price: u32,
}

/// Artikli jeftiniji od `limit`, u traženom smeru.
pub fn cheap<'a>(
    shelf: &'a [Item],
    limit: u32,
    down: bool,
) -> Box<dyn Iterator<Item = &'a Item> + 'a> {
    let items = shelf.iter().filter(move |item| item.price < limit);
    // Grane prave dva različita tipa. Kutija im daje zajednički.
    if down {
        Box::new(items.rev())
    } else {
        Box::new(items)
    }
}

/// Ponuda: sa svake police prva dva artikla u traženom smeru.
pub fn offer(shelves: &[Vec<Item>], limit: u32, down: bool) -> Vec<&str> {
    let mut out = Vec::new();
    for shelf in shelves {
        // Nova polica, nova kutija.
        let items = cheap(shelf, limit, down);
        out.extend(items.take(2).map(|item| item.name.as_str()));
    }
    out
}
