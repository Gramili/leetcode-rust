//! Podešavanja koja se menjaju dok program radi: slušaoci su zatvorenja,
//! a broj iz prijave služi za odjavu.
use std::cell::Cell;
use std::rc::Rc;

/// Observer: bilo koja funkcija koja prima ključ i novu vrednost.
type Listener = Box<dyn Fn(&str, u32)>;

/// Subject: vrednost i spisak prijavljenih, svaki pod svojim brojem.
struct Settings {
    volume: u32,
    next_id: u32,
    listeners: Vec<(u32, Listener)>,
}

impl Settings {
    /// Vraća broj prijave; zatvorenja se ne mogu porediti, broj može.
    fn subscribe(&mut self, listener: Listener) -> u32 {
        self.next_id += 1;
        self.listeners.push((self.next_id, listener));
        self.next_id
    }

    fn unsubscribe(&mut self, id: u32) -> bool {
        let before = self.listeners.len();
        self.listeners.retain(|(other, _)| *other != id);
        self.listeners.len() < before
    }

    fn set_volume(&mut self, value: u32) {
        // Ista vrednost nije promena, pa se niko ne budi.
        if self.volume == value {
            return;
        }
        self.volume = value;
        for (_, listener) in &self.listeners {
            listener("volume", value);
        }
    }
}

fn main() {
    let mut settings = Settings {
        volume: 50,
        next_id: 0,
        listeners: Vec::new(),
    };
    let saves = Rc::new(Cell::new(0));
    let counter = Rc::clone(&saves);
    // Prvi slušalac broji upise, drugi crta klizač.
    settings.subscribe(Box::new(move |_, _| {
        counter.set(counter.get() + 1);
    }));
    let slider = settings.subscribe(Box::new(|key, value| {
        println!("klizač: {key} = {value}");
    }));

    settings.set_volume(70); // prava promena
    settings.set_volume(70); // ista vrednost
    println!("odjavljen: {}", settings.unsubscribe(slider));
    settings.set_volume(30); // posle odjave
    println!("upisa: {}, zvuk: {}", saves.get(), settings.volume);
    println!("ponovo: {}", settings.unsubscribe(slider));
}
