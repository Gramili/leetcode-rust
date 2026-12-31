use std::sync::{Arc, Mutex};

const NAMES: [&str; 3] = ["Kasa", "Magacin", "Dostava"];

/// Ono što je jedno za ceo program.
struct Account {
    left: usize,
    sent: Vec<Arc<str>>,
}

/// Ručka na nalog kod operatera. `clone` ne pravi nov nalog: sve
/// kopije troše istu kvotu. Potpis pripada samo ovoj ručki.
#[derive(Clone)]
pub struct Client {
    inner: Arc<Mutex<Account>>,
    from: Arc<str>,
}

impl Client {
    pub fn new(quota: usize) -> Client {
        let (left, sent) = (quota, Vec::new());
        let inner = Arc::new(Mutex::new(Account { left, sent }));
        Client {
            inner,
            from: "Prodavnica".into(),
        }
    }

    /// Još jedna ručka na isti nalog, sa drugim potpisom.
    pub fn with_from(&self, from: &str) -> Client {
        let inner = Arc::clone(&self.inner);
        Client {
            inner,
            from: from.into(),
        }
    }

    pub fn send(&self) -> bool {
        let mut account = self.inner.lock().unwrap();
        if account.left == 0 {
            return false;
        }
        account.left -= 1;
        // Potpis je iz ručke, a ne sa zajedničkog naloga.
        account.sent.push(Arc::clone(&self.from));
        true
    }

    pub fn sent(&self) -> Vec<String> {
        let account = self.inner.lock().unwrap();
        account.sent.iter().map(|s| s.to_string()).collect()
    }
}

pub struct Part {
    client: Client,
}

impl Part {
    pub fn new(client: Client) -> Part {
        Part { client }
    }

    pub fn remind(&self) -> bool {
        self.client.send()
    }
}

/// Poslate poruke; `order` kaže koji deo programa šalje.
pub fn run(quota: usize, order: &[usize]) -> Vec<String> {
    let client = Client::new(quota);
    let parts = NAMES.map(|name| Part::new(client.with_from(name)));
    for &i in order {
        parts[i].remind();
    }
    client.sent()
}
