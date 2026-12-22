//! Vlasništvo nadole, slaba veza nagore.

use std::cell::RefCell;
use std::rc::{Rc, Weak};

pub type Link = Rc<RefCell<Folder>>;

pub struct Folder {
    name: String,
    size: u64,
    // Dete samo zna gde je roditelj, i ne drži ga u životu.
    parent: Weak<RefCell<Folder>>,
    // Roditelj je vlasnik dece. Vlasništvo ide samo nadole.
    children: Vec<Link>,
}

/// Nov folder, još bez ijedne veze. Brojač kreće od 1.
pub fn folder(name: &str, size: u64) -> Link {
    Rc::new(RefCell::new(Folder {
        name: name.to_string(),
        size,
        parent: Weak::new(),
        children: Vec::new(),
    }))
}

/// Jedna grana stabla: dve veze, a samo jedan nov vlasnik.
pub fn attach(parent: &Link, child: &Link) {
    parent.borrow_mut().children.push(Rc::clone(child));
    child.borrow_mut().parent = Rc::downgrade(parent);
}

/// Putanja od korena do foldera. Čita se odozdo, pa se na kraju obrne.
pub fn path(node: &Link) -> String {
    let mut names = vec![node.borrow().name.clone()];
    let mut above = node.borrow().parent.upgrade();
    while let Some(folder) = above {
        names.push(folder.borrow().name.clone());
        // Nema roditelja, ili ga više nema: oba puta se dobije `None`.
        above = folder.borrow().parent.upgrade();
    }
    names.reverse();
    names.join("/")
}

/// Veličina foldera zajedno sa svim što je ispod njega.
pub fn total(node: &Link) -> u64 {
    let folder = node.borrow();
    folder.size + folder.children.iter().map(total).sum::<u64>()
}

/// Ime, veličina i redni broj roditelja u spisku.
pub type Item<'a> = (&'a str, u64, Option<usize>);

/// Putanja do izabranog foldera i zbir celog stabla.
pub fn run(list: &[Item], pick: usize) -> (String, u64) {
    let mut all: Vec<Link> = Vec::new();
    for &(name, size, parent) in list {
        let node = folder(name, size);
        if let Some(above) = parent {
            attach(&all[above], &node);
        }
        all.push(node);
    }
    let answer = (path(&all[pick]), total(&all[0]));
    // Program pušta sve što drži. Koren ostaje bez vlasnika, pa nestaje
    // prvi, a za njim ostali.
    drop(all);
    answer
}
