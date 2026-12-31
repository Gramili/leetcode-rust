use std::borrow::Borrow;
use std::collections::HashMap;

/// Naziv artikla. Jednakost i heš su izvedeni iz jedinog polja.
#[derive(Debug, PartialEq, Eq, Hash)]
pub struct Item(pub String);

/// Obećanje mapi: tekst iznutra ima isti heš i istu jednakost.
impl Borrow<str> for Item {
    fn borrow(&self) -> &str {
        &self.0
    }
}

/// Zbir cena iz porudžbine, i koliko naziva nema u cenovniku.
pub fn total(prices: &HashMap<Item, u32>, order: &str) -> (u32, usize) {
    let (mut sum, mut unknown) = (0, 0);
    for name in order.split(',').map(str::trim) {
        // Item se ne pravi: za pitanje su dovoljna slova.
        match prices.get(name) {
            Some(price) => sum += price,
            None => unknown += 1,
        }
    }
    (sum, unknown)
}
