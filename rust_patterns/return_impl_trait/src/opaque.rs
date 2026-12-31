/// Artikal na polici. Polica je uređena po ceni, od najniže.
pub struct Item {
    pub name: String,
    pub price: u32,
}

/// Artikli jeftiniji od `limit`. Lanac ume i unazad, i to piše u
/// potpisu, pa o smeru odlučuje onaj ko zove.
pub fn cheap(
    shelf: &[Item],
    limit: u32, // sama granica ne prolazi
) -> impl DoubleEndedIterator<Item = &Item> {
    shelf.iter().filter(move |item| item.price < limit)
}

/// Dodaje prva dva. Za svaki tip lanca nastaje posebna kopija.
fn add<'a>(out: &mut Vec<&'a str>, items: impl Iterator<Item = &'a Item>) {
    out.extend(items.take(2).map(|item| item.name.as_str()));
}

/// Ponuda: sa svake police prva dva artikla u traženom smeru.
pub fn offer(shelves: &[Vec<Item>], limit: u32, down: bool) -> Vec<&str> {
    let mut out = Vec::new();
    for shelf in shelves {
        let items = cheap(shelf, limit);
        // Grane se ne spajaju u jednu vrednost: svaka odmah potroši svoj
        // lanac, pa tipovi smeju da budu različiti.
        if down {
            add(&mut out, items.rev());
        } else {
            add(&mut out, items);
        }
    }
    out
}
