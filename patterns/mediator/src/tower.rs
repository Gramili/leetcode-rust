use std::cell::{Cell, RefCell};
use std::collections::VecDeque;
use std::rc::{Rc, Weak};

#[derive(Clone, Copy, PartialEq)]
pub enum State {
    Away,
    Waiting,
    Landing,
}

/// Colleague: zna samo za kulu, a ni za jedan drugi avion.
pub struct Plane {
    pub name: String,
    pub state: Cell<State>,
    /// `Weak`: kula u redu drži avione, pa bi `Rc` napravio krug.
    tower: Weak<Tower>,
}

impl Plane {
    pub fn request(self: &Rc<Self>) {
        if let Some(tower) = self.tower.upgrade() {
            tower.on_request(self);
        }
    }

    pub fn done(&self) {
        if let Some(tower) = self.tower.upgrade() {
            tower.on_done(self);
        }
    }
}

/// Mediator: jedino mesto koje zna pravilo „na pisti je jedan“.
#[derive(Default)]
pub struct Tower {
    busy: Cell<bool>,
    queue: RefCell<VecDeque<Rc<Plane>>>,
}

impl Tower {
    /// Nov avion dobija vezu sa kulom. Ostalima se ništa ne javlja.
    pub fn join(self: &Rc<Self>, name: &str) -> Rc<Plane> {
        Rc::new(Plane {
            name: name.to_string(),
            state: Cell::new(State::Away),
            tower: Rc::downgrade(self),
        })
    }

    fn on_request(&self, plane: &Rc<Plane>) {
        if plane.state.get() != State::Away {
            return;
        }
        // `replace` upiše „zauzeto“ i vrati šta je bilo pre toga.
        if self.busy.replace(true) {
            plane.state.set(State::Waiting);
            self.queue.borrow_mut().push_back(Rc::clone(plane));
        } else {
            plane.state.set(State::Landing);
        }
    }

    fn on_done(&self, plane: &Plane) {
        if plane.state.get() != State::Landing {
            return;
        }
        plane.state.set(State::Away);
        // Pozajmica reda se završava ovde, pre javljanja avionu.
        let next = self.queue.borrow_mut().pop_front();
        match next {
            Some(next) => next.state.set(State::Landing),
            None => self.busy.set(false),
        }
    }
}

/// Događaji su „ime traži“ i „ime gotov“.
pub fn run(names: &[&str], events: &[&str]) -> String {
    let tower = Rc::new(Tower::default());
    let planes: Vec<_> = names.iter().map(|n| tower.join(n)).collect();
    let list = |state| -> Vec<&str> {
        let hit = planes.iter().filter(|p| p.state.get() == state);
        hit.map(|p| p.name.as_str()).collect()
    };
    let mut most = 0;
    for event in events {
        let (name, what) = event.split_once(' ').unwrap_or((event, ""));
        let Some(plane) = planes.iter().find(|p| p.name == name) else {
            continue;
        };
        match what {
            "traži" => plane.request(),
            "gotov" => plane.done(),
            _ => {}
        }
        most = most.max(list(State::Landing).len());
    }
    let landing = list(State::Landing).join(" i ");
    let waiting = list(State::Waiting).join(" i ");
    format!("pista: {landing}; čeka: {waiting}; najviše {most}")
}
