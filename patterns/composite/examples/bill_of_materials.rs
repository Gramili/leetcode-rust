//! Sastavnica proizvoda: deo ima cenu, a sklop delove, njihov broj i rad.

/// Stablo kao enum: vrste su dve i spisak je zatvoren.
enum Item {
    Part {
        name: &'static str,
        price: u32,
    },
    Assembly {
        name: &'static str,
        labor: u32,
        /// Broj komada pripada vezi, a ne samom delu.
        parts: Vec<(u32, Item)>,
    },
}

impl Item {
    /// Cena jednog komada, ma koliko duboko bio sastavljen.
    fn cost(&self) -> u32 {
        match self {
            Item::Part { price, .. } => *price,
            Item::Assembly { labor, parts, .. } => {
                let prices = parts.iter().map(|(n, item)| n * item.cost());
                labor + prices.sum::<u32>()
            }
        }
    }

    /// Koliko komada dela `wanted` treba za jedan ovakav proizvod.
    fn count(&self, wanted: &str) -> u32 {
        match self {
            Item::Part { name, .. } => u32::from(*name == wanted),
            // Brojevi se množe na putu od lista ka vrhu.
            Item::Assembly { parts, .. } => {
                let each = parts.iter().map(|(n, p)| n * p.count(wanted));
                each.sum()
            }
        }
    }

    fn name(&self) -> &str {
        match self {
            Item::Part { name, .. } | Item::Assembly { name, .. } => name,
        }
    }
}

fn main() {
    let screw = || Item::Part {
        name: "vijak",
        price: 5,
    };
    let board = Item::Part {
        name: "ploča",
        price: 900,
    };
    let leg = Item::Assembly {
        name: "noga",
        labor: 40,
        parts: vec![
            (
                1,
                Item::Part {
                    name: "letva",
                    price: 200,
                },
            ),
            (3, screw()),
        ],
    };
    println!("{}: {} din", leg.name(), leg.cost());

    let table = Item::Assembly {
        name: "sto",
        labor: 300,
        parts: vec![(1, board), (4, leg), (2, screw())],
    };
    println!("{}: {} din", table.name(), table.cost());
    println!("vijaka: {}", table.count("vijak"));
}
