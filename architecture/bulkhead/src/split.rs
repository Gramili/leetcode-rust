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

/// Radnici podeljeni unapred: njih `room` radi samo cene, a ostali
/// samo katalog. Niko ne prelazi na drugu stranu.
pub fn serve(asks: &[Request], courier: u32, room: usize) -> Vec<Reply> {
    let mut all = [0; WORKERS];
    let (prices, catalog) = all.split_at_mut(room);
    let mut replies = Vec::new();
    for request in asks {
        let (team, took) = match request.page {
            Page::Catalog => (&mut *catalog, 1),
            Page::Price => (&mut *prices, courier),
        };
        // Bira se samo unutar svog dela.
        team.sort_unstable();
        let mut start = request.at.max(team[0]);
        // Pun deo za cene ne pravi red, nego odmah odbija.
        let refused = request.page == Page::Price && start > request.at;
        if refused {
            start = request.at;
        } else {
            team[0] = start + took;
        }
        replies.push(Reply {
            start,
            done: if refused { start } else { start + took },
            refused,
        });
    }
    replies
}
