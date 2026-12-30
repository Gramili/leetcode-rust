//! „Javi mi kad stigne“: prijava važi za jedan proizvod, a slušalac sam
//! kaže da li hoće da ostane na spisku.

/// Šta izvor radi sa prijavom posle obaveštenja.
#[derive(PartialEq)]
enum Reply {
    Keep,
    Done,
}

/// Observer: dobija proizvod i količinu, vraća odluku o prijavi.
trait Watcher {
    fn arrived(&mut self, product: &str, count: u32) -> Reply;
}

/// ConcreteObserver: kupac čeka dovoljnu količinu, i to jednom.
struct Buyer {
    name: String,
    wants: u32,
}

impl Watcher for Buyer {
    fn arrived(&mut self, product: &str, count: u32) -> Reply {
        if count < self.wants {
            return Reply::Keep; // čeka sledeću isporuku
        }
        println!("{}: {product}, stiglo {count}", self.name);
        Reply::Done
    }
}

/// ConcreteObserver: izveštaj sabira sve isporuke i ne odlazi.
struct Report {
    total: u32,
}

impl Watcher for Report {
    fn arrived(&mut self, _product: &str, count: u32) -> Reply {
        self.total += count;
        println!("izveštaj: ukupno {}", self.total);
        Reply::Keep // ostaje za svaku isporuku
    }
}

/// Subject: uz svaku prijavu stoji proizvod na koji se odnosi.
#[derive(Default)]
struct Warehouse {
    watchers: Vec<(String, Box<dyn Watcher>)>,
}

impl Warehouse {
    fn watch(&mut self, product: &str, watcher: Box<dyn Watcher>) {
        self.watchers.push((product.to_string(), watcher));
    }

    fn deliver(&mut self, product: &str, count: u32) {
        self.watchers.retain_mut(|(wanted, watcher)| {
            // Tuđ proizvod: prijava ostaje, a slušalac se ne budi.
            let foreign = wanted != product;
            foreign || watcher.arrived(product, count) == Reply::Keep
        });
    }
}

fn buyer(name: &str, wants: u32) -> Box<Buyer> {
    let name = name.to_string();
    Box::new(Buyer { name, wants })
}

fn main() {
    let mut warehouse = Warehouse::default();
    warehouse.watch("lampa", buyer("Ana", 1));
    warehouse.watch("lampa", buyer("Marko", 5));
    warehouse.watch("sto", buyer("Iva", 1));
    warehouse.watch("lampa", Box::new(Report { total: 0 }));

    warehouse.deliver("lampa", 3);
    println!("prijava: {}", warehouse.watchers.len());
    warehouse.deliver("lampa", 8);
    println!("ostalo: {}", warehouse.watchers.len());
}
