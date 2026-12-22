//! Antiobrazac: jaka veza u oba smera.

use std::cell::RefCell;
use std::rc::Rc;

pub type Link = Rc<RefCell<Folder>>;

pub struct Folder {
    name: String,
    size: u64,
    // Dete je vlasnik roditelja...
    parent: Option<Link>,
    // ...a roditelj vlasnik dece. Svaki par je tako jedan krug.
    children: Vec<Link>,
}

/// Nov folder, još bez ijedne veze. Brojač kreće od 1.
pub fn folder(name: &str, size: u64) -> Link {
    Rc::new(RefCell::new(Folder {
        name: name.to_string(),
        size,
        parent: None,
        children: Vec::new(),
    }))
}

/// Jedna grana stabla: dve veze, dva nova vlasnika.
pub fn attach(parent: &Link, child: &Link) {
    parent.borrow_mut().children.push(Rc::clone(child));
    child.borrow_mut().parent = Some(Rc::clone(parent));
}

/// Putanja od korena do foldera. Čita se odozdo, pa se na kraju obrne.
pub fn path(node: &Link) -> String {
    let mut names = vec![node.borrow().name.clone()];
    let mut above = node.borrow().parent.clone();
    while let Some(folder) = above {
        names.push(folder.borrow().name.clone());
        // Svaki korak diže brojač sledećem, i spušta ga prethodnom.
        above = folder.borrow().parent.clone();
    }
    names.reverse();
    names.join("/")
}

/// Veličina foldera zajedno sa svim što je ispod njega.
pub fn total(node: &Link) -> u64 {
    let folder = node.borrow();
    folder.size + folder.children.iter().map(total).sum::<u64>()
}

/// Ručno prekidanje krugova u celom podstablu. Mora da se pozove pre
/// puštanja korena; ništa u programu na to ne podseća.
pub fn dismantle(node: &Link) {
    let mut folder = node.borrow_mut();
    folder.parent = None;
    folder.children.iter().for_each(dismantle);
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
    // Program pušta sve što drži. Folderi i dalje drže jedni druge.
    drop(all);
    answer
}
