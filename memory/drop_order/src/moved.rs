use std::cell::RefCell;

/// Upiše svoje ime kad nestane.
pub struct Item<'a> {
    pub name: String,
    pub log: &'a RefCell<Vec<String>>,
}

impl<'a> Item<'a> {
    fn new(name: &str, log: &'a RefCell<Vec<String>>) -> Self {
        let name = name.to_string();
        Item { name, log }
    }
}

impl Drop for Item<'_> {
    fn drop(&mut self) {
        self.log.borrow_mut().push(self.name.clone());
    }
}

pub fn run(names: [&str; 3]) -> String {
    let log = RefCell::new(Vec::new());
    {
        let mut all = Vec::new();
        let a = Item::new(names[0], &log);
        let _b = Item::new(names[1], &log);
        // Vlasnik postaje all, pa a više nema šta da pusti.
        all.push(a);
        all.push(Item::new(names[2], &log));
    }
    log.take().join(" ")
}
