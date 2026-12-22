//! Upisi idu u jedan stek, čitanja iz drugog, a presipa se tek kad je drugi
//! prazan. Svaka naredba je O(1) u proseku; pojedinačan `pop` ili `peek`
//! može da bude O(n).

pub struct MyQueue {
    // Noviji deo reda: najnoviji element je na vrhu.
    inbox: Vec<i32>,
    // Stariji deo reda, već okrenut: čelo reda je na vrhu.
    outbox: Vec<i32>,
}

impl MyQueue {
    pub fn new() -> Self {
        MyQueue {
            inbox: Vec::new(),
            outbox: Vec::new(),
        }
    }

    pub fn push(&mut self, x: i32) {
        self.inbox.push(x);
    }

    /// Posle ovoga je čelo reda sigurno na vrhu izlaznog steka.
    fn refill(&mut self) {
        // Dok u izlaznom ima ičega, to je starije od svega u ulaznom.
        // Presipanje bi novije stavilo preko starijeg.
        if self.outbox.is_empty() {
            while let Some(x) = self.inbox.pop() {
                self.outbox.push(x);
            }
        }
    }

    pub fn pop(&mut self) -> i32 {
        self.refill();
        self.outbox.pop().unwrap()
    }

    pub fn peek(&mut self) -> i32 {
        self.refill();
        // Samo pogled. Presipanje ostaje, i sledeći poziv ga ne plaća.
        *self.outbox.last().unwrap()
    }

    pub fn empty(&self) -> bool {
        self.inbox.is_empty() && self.outbox.is_empty()
    }
}

impl Default for MyQueue {
    fn default() -> Self {
        Self::new()
    }
}
