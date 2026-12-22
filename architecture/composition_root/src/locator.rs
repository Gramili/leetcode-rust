use std::any::{Any, TypeId};
use std::cell::RefCell;
use std::collections::HashMap;

/// Spisak usluga po tipu: ko god nešto treba, pita ovde.
#[derive(Default)]
pub struct Services {
    items: HashMap<TypeId, Box<dyn Any>>,
}

impl Services {
    pub fn add<T: 'static>(&mut self, item: T) {
        self.items.insert(TypeId::of::<T>(), Box::new(item));
    }

    pub fn get<T: 'static>(&self) -> &T {
        let found = self.items.get(&TypeId::of::<T>());
        // Da li usluga postoji, zna se tek kad je neko zatraži.
        found
            .and_then(|item| item.downcast_ref())
            .expect("nema usluge")
    }
}

pub struct Clock(pub i64);

#[derive(Default)]
pub struct Mailer {
    pub sent: RefCell<Vec<String>>,
}

/// Iz potpisa se ne vidi da su potrebni i sat i pošta.
pub fn remind(services: &Services, users: &[(&str, i64)]) {
    let today = services.get::<Clock>().0;
    for &(name, until) in users {
        if (0..=3).contains(&(until - today)) {
            let mailer = services.get::<Mailer>();
            mailer.sent.borrow_mut().push(name.to_string());
        }
    }
}

/// Pokretanje programa. Pošta je zaboravljena, a ovo se prevodi.
pub fn start(day: i64) -> Services {
    let mut services = Services::default();
    services.add(Clock(day));
    services
}
