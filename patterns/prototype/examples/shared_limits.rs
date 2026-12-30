//! Plitka i duboka kopija: `Rc` u prototipu znači da je deo zajednički.
use std::cell::RefCell;
use std::rc::Rc;

/// Prototype: podešavanje servera. `derive(Clone)` kopira svako polje,
/// a kopija polja `Rc` je još jedan vlasnik iste vrednosti.
#[derive(Clone)]
struct Server {
    name: String,
    limits: Rc<RefCell<Vec<u32>>>,
}

impl Server {
    /// Kopija po šablonu, sa zajedničkim ograničenjima.
    fn shallow(&self, name: &str) -> Server {
        Server {
            name: name.to_string(),
            ..self.clone()
        }
    }

    /// Kopija po šablonu, sa sopstvenim ograničenjima.
    fn deep(&self, name: &str) -> Server {
        // Kopira se sam spisak, pa se od njega pravi nov `Rc`.
        let own = self.limits.borrow().clone();
        let limits = Rc::new(RefCell::new(own));
        Server {
            name: name.to_string(),
            limits,
        }
    }

    fn show(&self) {
        println!("{}: {:?}", self.name, self.limits.borrow());
    }
}

fn main() {
    let limits = Rc::new(RefCell::new(vec![100, 20]));
    let main = Server {
        name: "glavni".to_string(),
        limits,
    };
    let test = main.shallow("proba");
    let night = main.deep("noćni");
    println!("vlasnika spiska: {}", Rc::strong_count(&main.limits));

    // Na probnom serveru ograničenje se spušta na 1.
    test.limits.borrow_mut()[0] = 1;
    main.show();
    test.show();
    night.show();
}
