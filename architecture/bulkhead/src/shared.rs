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

/// Svi radnici uzimaju iz istog reda. `courier` je koliko sekundi
/// kurirska služba smišlja odgovor; katalog traje jednu sekundu.
pub fn serve(asks: &[Request], courier: u32) -> Vec<Reply> {
    // Za svakog radnika: od koje je sekunde slobodan.
    let mut free = [0; WORKERS];
    let mut replies = Vec::new();
    for request in asks {
        // Uzima onaj ko se prvi oslobodi, ma šta posao bio.
        free.sort_unstable();
        let start = request.at.max(free[0]);
        let took = match request.page {
            Page::Catalog => 1,
            // Radnik stoji dok služba ne odgovori.
            Page::Price => courier,
        };
        free[0] = start + took;
        replies.push(Reply {
            start,
            done: free[0],
            refused: false,
        });
    }
    replies
}
