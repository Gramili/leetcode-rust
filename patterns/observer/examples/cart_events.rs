//! Korpa: slušalac koji u toku obaveštavanja i sam menja korpu. Nove
//! promene idu u red, pa svi vide isti redosled događaja.
use std::collections::VecDeque;

#[derive(Clone, Copy, Debug)]
enum Event {
    Added(u32),
    GiftAdded,
}

/// Observer: korpu ne dobija; svoju želju stavlja u red `more`.
trait Listener {
    fn on(&mut self, event: Event, more: &mut VecDeque<Event>);
}

/// ConcreteObserver: preko 3000 dinara dodaje poklon, samo jednom.
struct GiftRule {
    sum: u32,
    given: bool,
}

impl Listener for GiftRule {
    fn on(&mut self, event: Event, more: &mut VecDeque<Event>) {
        if let Event::Added(price) = event {
            self.sum += price;
        }
        if self.sum > 3000 && !self.given {
            self.given = true;
            // Ne zove korpu, samo najavi šta treba da se desi.
            more.push_back(Event::GiftAdded);
        }
    }
}

/// ConcreteObserver: ekran ispisuje događaje redom kojim stižu.
struct Screen;

impl Listener for Screen {
    fn on(&mut self, event: Event, _more: &mut VecDeque<Event>) {
        println!("ekran: {event:?}");
    }
}

/// Subject.
struct Cart {
    items: usize,
    listeners: Vec<Box<dyn Listener>>,
}

impl Cart {
    fn add(&mut self, price: u32) {
        let mut queue = VecDeque::from([Event::Added(price)]);
        // Sledeći događaj kreće tek kad su svi čuli prethodni.
        while let Some(event) = queue.pop_front() {
            self.items += 1;
            for listener in &mut self.listeners {
                listener.on(event, &mut queue);
            }
        }
    }
}

fn main() {
    let rule = GiftRule {
        sum: 0,
        given: false,
    };
    let mut cart = Cart {
        items: 0,
        listeners: vec![Box::new(rule), Box::new(Screen)],
    };
    cart.add(1800); // ispod praga
    cart.add(1500); // prelazi prag
    cart.add(900); // poklon je već dat
    println!("stavki: {}", cart.items);
}
