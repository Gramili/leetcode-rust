//! Stilovi u uređivaču teksta: fabrika ih deli, ali ih ne drži u životu.
use std::collections::HashMap;
use std::rc::{Rc, Weak};

/// Flyweight: ceo opis izgleda, ujedno i ključ po kome se traži.
#[derive(Clone, PartialEq, Eq, Hash)]
struct Style {
    font: String,
    size: u32,
    bold: bool,
}

/// FlyweightFactory: `Weak` zna za stil, ali ga ne poseduje.
#[derive(Default)]
struct Styles {
    known: HashMap<Style, Weak<Style>>,
}

impl Styles {
    fn get(&mut self, style: &Style) -> Rc<Style> {
        // Stil koji još neko koristi deli se dalje.
        if let Some(rc) = self.known.get(style).and_then(Weak::upgrade) {
            return rc;
        }
        let rc = Rc::new(style.clone());
        self.known.insert(style.clone(), Rc::downgrade(&rc));
        rc
    }

    /// Koliko stilova trenutno neko koristi.
    fn alive(&self) -> usize {
        self.known.values().filter(|w| w.strong_count() > 0).count()
    }
}

/// Deo teksta: slova su njegova, a stil je zajednički.
struct Run {
    text: &'static str,
    style: Rc<Style>,
}

fn main() {
    let mut styles = Styles::default();
    let plain = Style {
        font: "Rubik".into(),
        size: 14,
        bold: false,
    };
    let bold = Style {
        bold: true,
        ..plain.clone()
    };

    let mut runs = vec![
        Run {
            text: "Dobar ",
            style: styles.get(&plain),
        },
        Run {
            text: "dan",
            style: styles.get(&bold),
        },
        Run {
            text: ", svete",
            style: styles.get(&plain),
        },
    ];
    let shared = Rc::strong_count(&runs[0].style);
    println!("stilova {}, običan dele {shared}", styles.alive());

    // Izmena jednog dela: traži se drugi stil, stari se ne dira.
    let changed = Style {
        size: 20,
        ..(*runs[0].style).clone()
    };
    runs[0].style = styles.get(&changed);
    println!(
        "{}{}, {}",
        runs[0].text, runs[0].style.size, runs[2].style.size
    );

    // Kad ode poslednji deo sa podebljanim stilom, nestaje i stil.
    let before = styles.alive();
    runs.remove(1);
    println!("stilova pre {before}, posle {}", styles.alive());
    println!("zapisa u fabrici {}", styles.known.len());
}
