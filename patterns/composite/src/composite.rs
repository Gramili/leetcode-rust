/// Component: ono što važi i za fajl i za ceo folder.
pub trait Entry {
    fn size(&self) -> u32;
}

/// Leaf: list stabla. Odgovor zna odmah.
pub struct File {
    pub name: String,
    pub size: u32,
}

impl Entry for File {
    fn size(&self) -> u32 {
        self.size
    }
}

/// Composite: drži druge stavke, a da ne zna koje su vrste.
pub struct Folder {
    pub name: String,
    pub children: Vec<Box<dyn Entry>>,
}

impl Entry for Folder {
    fn size(&self) -> u32 {
        let mut sum = 0;
        for child in &self.children {
            // Isto pitanje, ma šta dete bilo. Nema „ako je folder“.
            sum += child.size();
        }
        sum
    }
}

/// Client: radi jednako sa jednim fajlom i sa celim stablom.
pub fn summary(entry: &dyn Entry) -> String {
    format!("zauzeto: {} KB", entry.size())
}
