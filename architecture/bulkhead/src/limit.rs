/// Radnika je četiri, za sve stranice zajedno.
pub const WORKERS: usize = 4;

/// Stranica koju kupac traži. Samo `Price` zove kurirsku službu.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Page {
    Catalog,
    Price,
}

/// Zahtev: u kojoj je sekundi stigao, i za koju stranicu.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Request {
    pub at: u32,
    pub page: Page,
}

/// Kad je zahtev uzet, kad je odgovoreno, i da li je odbijen.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Reply {
    pub start: u32,
    pub done: u32,
    pub refused: bool,
}

/// Pregrada: toliko poziva jednoj zavisnosti sme da traje odjednom.
pub struct Bulkhead {
    /// Za svako mesto: do koje je sekunde zauzeto.
    slots: Vec<u32>,
}

impl Bulkhead {
    pub fn new(room: usize) -> Self {
        Bulkhead {
            slots: vec![0; room],
        }
    }

    /// Slobodno mesto, ili odmah `None`. Ovde se nikad ne čeka.
    pub fn try_enter(&mut self, now: u32) -> Option<&mut u32> {
        self.slots.iter_mut().find(|until| **until <= now)
    }
}

/// Radnici su zajednički, ali pred kurirskom službom je pregrada.
pub fn serve(asks: &[Request], courier: u32, room: usize) -> Vec<Reply> {
    let mut free = [0; WORKERS];
    let mut bulkhead = Bulkhead::new(room);
    let mut replies = Vec::new();
    for request in asks {
        free.sort_unstable();
        let start = request.at.max(free[0]);
        // `None` znači da je pregrada puna.
        let took = match request.page {
            Page::Catalog => Some(1),
            Page::Price => bulkhead.try_enter(start).map(|slot| {
                *slot = start + courier;
                courier
            }),
        };
        // Odbijen zahtev ne troši vreme: radnik je opet slobodan.
        free[0] = start + took.unwrap_or(0);
        replies.push(Reply {
            start,
            done: free[0],
            refused: took.is_none(),
        });
    }
    replies
}
