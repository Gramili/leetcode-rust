use std::sync::{Arc, Mutex};

const NAMES: [&str; 3] = ["Kasa", "Magacin", "Dostava"];

/// Nalog kod operatera: koliko poruka je ostalo i šta je otišlo.
struct Account {
    left: usize,
    sent: Vec<String>,
}

pub struct Client {
    account: Mutex<Account>,
}

impl Client {
    pub fn new(quota: usize) -> Client {
        let (left, sent) = (quota, Vec::new());
        let account = Mutex::new(Account { left, sent });
        Client { account }
    }

    /// Pošalje poruku potpisanu sa `from`, ili vrati `false`.
    pub fn send(&self, from: &str) -> bool {
        let mut account = self.account.lock().unwrap();
        if account.left == 0 {
            return false;
        }
        account.left -= 1;
        account.sent.push(from.to_string());
        true
    }

    pub fn sent(&self) -> Vec<String> {
        self.account.lock().unwrap().sent.clone()
    }
}

/// Deo programa. Uz klijenta čuva i svoj potpis.
pub struct Part {
    client: Arc<Client>,
    from: String,
}

impl Part {
    pub fn new(client: Arc<Client>, from: &str) -> Part {
        let from = from.to_string();
        Part { client, from }
    }

    pub fn remind(&self) -> bool {
        // Klijent ne zna ko ga zove, pa potpis ide uz svaku poruku.
        self.client.send(&self.from)
    }
}

/// Poslate poruke; `order` kaže koji deo programa šalje.
pub fn run(quota: usize, order: &[usize]) -> Vec<String> {
    // Omotač dodaje onaj ko koristi klijenta.
    let client = Arc::new(Client::new(quota));
    let open = |name| Part::new(Arc::clone(&client), name);
    let parts = NAMES.map(open);
    for &i in order {
        parts[i].remind();
    }
    client.sent()
}
