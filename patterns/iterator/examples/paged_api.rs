//! Spisak koji stiže stranicu po stranicu: iterator traži sledeću tek kad
//! prethodna potroši sve, pa se ne preuzima ništa suvišno.
use std::vec::IntoIter;

/// Udaljeni servis: po tri porudžbine na stranici, najviše tri stranice.
struct Api {
    pages: [&'static [u32]; 3],
}

impl Api {
    fn fetch(&self, page: usize) -> Vec<u32> {
        println!("preuzeta stranica {}", page + 1);
        self.pages.get(page).map_or(Vec::new(), |p| p.to_vec())
    }

    /// Aggregate daje obilazak. Do prvog `next` se ne preuzima ništa.
    fn orders(&self) -> Orders<'_> {
        Orders {
            api: self,
            page: 0,
            ready: Vec::new().into_iter(),
            done: false,
        }
    }
}

/// ConcreteIterator: broj sledeće stranice i ostatak trenutne.
struct Orders<'a> {
    api: &'a Api,
    page: usize,
    ready: IntoIter<u32>,
    done: bool,
}

impl Iterator for Orders<'_> {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if let Some(order) = self.ready.next() {
            return Some(order);
        }
        if self.done {
            return None;
        }
        let fresh = self.api.fetch(self.page);
        self.page += 1;
        // Nepuna stranica je poslednja: posle nje se servis ne zove.
        self.done = fresh.len() < 3;
        self.ready = fresh.into_iter();
        self.ready.next()
    }
}

fn main() {
    let api = Api {
        pages: [&[120, 80, 310], &[45, 500, 60], &[75]],
    };

    // Prva velika je na drugoj stranici, pa treća ostaje nepreuzeta.
    let big = api.orders().find(|&amount| amount > 400);
    println!("prva preko 400: {big:?}");

    let sum: u32 = api.orders().sum();
    println!("ukupno: {sum}");
}
