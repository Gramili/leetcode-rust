//! Mapa igre: polja drže pogled na zajedničku vrstu, a šta je na kom
//! mestu dolazi spolja.
use std::mem::size_of;

/// Flyweight: opis vrste polja, isti za celu mapu. Nepromenljiv je.
struct TileKind {
    sign: char,
    /// Koliko koraka košta prelazak; `None` je neprohodno.
    cost: Option<u32>,
}

/// Sve vrste su poznate unapred, pa im mapa i brojači ne trebaju.
static GRASS: TileKind = TileKind {
    sign: '.',
    cost: Some(1),
};
static SWAMP: TileKind = TileKind {
    sign: '~',
    cost: Some(3),
};
static WALL: TileKind = TileKind {
    sign: '#',
    cost: None,
};

impl TileKind {
    /// Mesto je spoljno stanje: stiže kao argument, ne pamti se.
    fn enter(&self, at: usize) -> String {
        match self.cost {
            Some(cost) => format!("polje {at}: cena {cost}"),
            None => format!("polje {at}: zid"),
        }
    }
}

struct Map {
    tiles: Vec<&'static TileKind>,
}

impl Map {
    fn parse(text: &str) -> Map {
        let kinds = [&GRASS, &SWAMP, &WALL];
        // Nepoznat znak postaje trava.
        let pick = |c| kinds.into_iter().find(|k| k.sign == c);
        let tiles = text.chars().map(|c| pick(c).unwrap_or(&GRASS));
        Map {
            tiles: tiles.collect(),
        }
    }

    fn draw(&self) -> String {
        self.tiles.iter().map(|t| t.sign).collect()
    }
}

fn main() {
    let mut map = Map::parse("..~#.");
    println!("{}", map.draw());
    println!("{}", map.tiles[2].enter(2));
    println!("{}", map.tiles[3].enter(3));

    // Jedno polje se menja zamenom pogleda, a ne izmenom vrste.
    map.tiles[3] = &GRASS;
    println!("{}", map.draw());
    let shared = std::ptr::eq(map.tiles[0], map.tiles[3]);
    println!("ista trava: {shared}");
    let smaller = size_of::<&TileKind>() < size_of::<TileKind>();
    println!("pogled manji od opisa: {smaller}");
}
