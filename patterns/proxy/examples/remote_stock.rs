//! Stanje magacina na drugom računaru: zamenik poziv pretvara u poruku.
use std::cell::Cell;

/// Subject: pitanje o stanju. `Result` stoji zbog udaljene izvedbe.
trait Stock {
    fn count(&self, item: &str) -> Result<u32, String>;
}

/// RealSubject: magacin, na svom računaru.
struct Warehouse {
    items: Vec<(&'static str, u32)>,
}

impl Stock for Warehouse {
    fn count(&self, item: &str) -> Result<u32, String> {
        let found = self.items.iter().find(|(name, _)| *name == item);
        found.map(|(_, n)| *n).ok_or(format!("nema artikla {item}"))
    }
}

/// Druga strana veze: tekst pretvori u poziv, a odgovor u tekst.
struct Server {
    stock: Warehouse,
    online: Cell<bool>,
}

impl Server {
    fn send(&self, line: &str) -> Option<String> {
        println!("-> {line}");
        if !self.online.get() {
            return None;
        }
        let reply = match self.stock.count(line.strip_prefix("count ")?) {
            Ok(n) => format!("ok {n}"),
            Err(e) => format!("err {e}"),
        };
        println!("<- {reply}");
        Some(reply)
    }
}

/// Proxy: isti trait, a unutra samo veza. O artiklima ne zna ništa.
struct RemoteStock<'a> {
    server: &'a Server,
}

impl Stock for RemoteStock<'_> {
    fn count(&self, item: &str) -> Result<u32, String> {
        let reply = self.server.send(&format!("count {item}"));
        let reply = reply.ok_or("magacin se ne javlja")?;
        match reply.split_once(' ') {
            // Tekst sa mreže može biti bilo šta, pa se i broj proverava.
            Some(("ok", n)) => n.parse().map_err(|_| "loš broj".into()),
            Some(("err", text)) => Err(text.to_string()),
            _ => Err("nepoznat odgovor".to_string()),
        }
    }
}

/// Klijent: ne zna gde je magacin.
fn offer(stock: &dyn Stock, item: &str) -> String {
    match stock.count(item) {
        Ok(n) => format!("{item}: na stanju {n}"),
        Err(e) => format!("{item}: {e}"),
    }
}

fn main() {
    let stock = Warehouse {
        items: vec![("vijak", 12), ("ekser", 0)],
    };
    let server = Server {
        stock,
        online: Cell::new(true),
    };
    let remote = RemoteStock { server: &server };
    println!("{}", offer(&remote, "vijak"));
    println!("{}", offer(&remote, "lepak"));
    server.online.set(false);
    println!("{}", offer(&remote, "ekser"));
}
