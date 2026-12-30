//! Sačuvana igra: snimak se drži u više mesta i učitava više puta. U njega
//! ne ulazi sve, a sveska sa mestima ne zna šta je unutra.
use std::collections::BTreeMap;

mod game {
    /// Originator: igra u toku.
    pub struct Game {
        level: u32,
        health: u32,
        items: Vec<&'static str>,
        /// Broj poraza prati igrača, pa ga učitavanje ne sme vratiti.
        deaths: u32,
    }

    /// Memento: polja su privatna i izvan ovog modula se ne vide.
    pub struct Save {
        level: u32,
        health: u32,
        items: Vec<&'static str>,
    }

    impl Game {
        pub fn new() -> Game {
            Game {
                level: 1,
                health: 100,
                items: Vec::new(),
                deaths: 0,
            }
        }

        pub fn save(&self) -> Save {
            // Torba se kopira: posle ovoga igra menja samo svoju.
            let items = self.items.clone();
            Save {
                level: self.level,
                health: self.health,
                items,
            }
        }

        /// Pozajmljen snimak ostaje u svesci i može opet da se učita.
        pub fn load(&mut self, save: &Save) {
            self.level = save.level;
            self.health = save.health;
            self.items = save.items.clone();
        }

        pub fn find(&mut self, item: &'static str) {
            self.items.push(item);
            self.level += 1;
        }

        pub fn fight(&mut self, damage: u32) {
            self.health = self.health.saturating_sub(damage);
            self.deaths += u32::from(self.health == 0);
        }

        pub fn show(&self) -> String {
            let Game {
                level,
                health,
                items,
                deaths,
            } = self;
            format!("nivo {level}, {health} %, {items:?}, poraza {deaths}")
        }
    }
}

use game::{Game, Save};

fn main() {
    // Caretaker: mesta po imenu, a sadržaj mu je nepoznat.
    let mut slots: BTreeMap<&str, Save> = BTreeMap::new();
    let mut game = Game::new();
    game.find("ključ");
    slots.insert("pre zmaja", game.save());

    for damage in [150, 60] {
        game.find("mač"); // uzeto posle snimanja
        game.fight(damage);
        println!("borba: {}", game.show());
        if let Some(save) = slots.get("pre zmaja") {
            game.load(save);
            println!("učitano: {}", game.show());
        }
    }
}
