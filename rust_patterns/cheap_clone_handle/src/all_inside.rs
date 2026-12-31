use std::sync::{Arc, Mutex};

const NAMES: [&str; 3] = ["Kasa", "Magacin", "Dostava"];

/// Sve o klijentu na jednom mestu, pa i potpis.
struct Account {
    left: usize,
    sent: Vec<String>,
    from: String,
}

/// Deljenje je sakriveno, pa tip izgleda kao obična vrednost.
#[derive(Clone)]
pub struct Client {
    inner: Arc<Mutex<Account>>,
}

impl Client {
    pub fn new(quota: usize) -> Client {
        let (left, sent) = (quota, Vec::new());
        let from = String::from("Prodavnica");
        let account = Account { left, sent, from };
        let inner = Arc::new(Mutex::new(account));
        Client { inner }
    }

    pub fn set_from(&self, from: &str) {
        self.inner.lock().unwrap().from = from.to_string();
    }

    pub fn send(&self) -> bool {
        let mut account = self.inner.lock().unwrap();
        if account.left == 0 {
            return false;
        }
        account.left -= 1;
        let from = account.from.clone();
        account.sent.push(from);
        true
    }

    pub fn sent(&self) -> Vec<String> {
        self.inner.lock().unwrap().sent.clone()
    }
}

pub struct Part {
    client: Client,
}

impl Part {
    pub fn new(client: Client, from: &str) -> Part {
        // „Ovo je moja kopija, pa smem da je podesim.“
        client.set_from(from);
        Part { client }
    }

    pub fn remind(&self) -> bool {
        self.client.send()
    }
}

/// Poslate poruke; `order` kaže koji deo programa šalje.
pub fn run(quota: usize, order: &[usize]) -> Vec<String> {
    let client = Client::new(quota);
    let parts = NAMES.map(|name| Part::new(client.clone(), name));
    for &i in order {
        parts[i].remind();
    }
    client.sent()
}
