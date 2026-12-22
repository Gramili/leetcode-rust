// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "arena": "/// Redni broj foldera u nizu `nodes`. Poseban tip, da se ne pomeša sa\n/// veličinom ili nekim drugim brojem.\n#[derive(Clone, Copy, Debug, PartialEq, Eq)]\npub struct NodeId(u32);\n\n/// Veza ka roditelju; koren je nema.\ntype Link = Option<NodeId>;\n\nstruct Folder {\n    name: String,\n    size: u64,\n    // Obe veze su brojevi. Broj nikoga ne drži u životu.\n    parent: Link,\n    children: Vec<NodeId>,\n}\n\n/// Jedini vlasnik svih foldera.\n#[derive(Default)]\npub struct Tree {\n    nodes: Vec<Folder>,\n}\n\nimpl Tree {\n    /// Nov folder ide na kraj niza, i to mesto je njegov broj.\n    pub fn add(&mut self, name: &str, size: u64, parent: Link) -> NodeId {\n        let next = u32::try_from(self.nodes.len()).expect(\"previše foldera\");\n        let id = NodeId(next);\n        self.nodes.push(Folder {\n            name: name.to_string(),\n            size,\n            parent,\n            children: Vec::new(),\n        });\n        if let Some(above) = parent {\n            // Prethodna izmena je završena, pa je ova slobodna.\n            self.nodes[above.0 as usize].children.push(id);\n        }\n        id\n    }\n\n    /// Broj u folder. Samo ovde se čita niz.\n    fn at(&self, id: NodeId) -> &Folder {\n        &self.nodes[id.0 as usize]\n    }\n\n    /// Putanja od korena do foldera. Čita se odozdo, pa se obrne.\n    pub fn path(&self, id: NodeId) -> String {\n        let mut names = vec![self.at(id).name.as_str()];\n        let mut above = self.at(id).parent;\n        while let Some(id) = above {\n            names.push(self.at(id).name.as_str());\n            // Prepisuje se samo broj; nijedan brojač se ne menja.\n            above = self.at(id).parent;\n        }\n        names.reverse();\n        names.join(\"/\")\n    }\n\n    /// Veličina foldera zajedno sa svim što je ispod njega.\n    pub fn total(&self, id: NodeId) -> u64 {\n        let folder = self.at(id);\n        let below = folder.children.iter().map(|&child| self.total(child));\n        folder.size + below.sum::<u64>()\n    }\n}\n\n/// Ime, veličina i redni broj roditelja u spisku.\npub type Item<'a> = (&'a str, u64, Option<usize>);\n\n/// Putanja do izabranog foldera i zbir celog stabla.\npub fn run(list: &[Item], pick: usize) -> (String, u64) {\n    let mut tree = Tree::default();\n    let mut ids: Vec<NodeId> = Vec::new();\n    for &(name, size, parent) in list {\n        let above = parent.map(|index| ids[index]);\n        ids.push(tree.add(name, size, above));\n    }\n    let answer = (tree.path(ids[pick]), tree.total(ids[0]));\n    // Nestaje niz, i sa njim svi folderi. Krugova vlasništva nema.\n    drop(tree);\n    answer\n}\n",
  "rc_cycle": "use std::cell::RefCell;\nuse std::rc::Rc;\n\npub type Link = Rc<RefCell<Folder>>;\n\npub struct Folder {\n    name: String,\n    size: u64,\n    // Dete je vlasnik roditelja...\n    parent: Option<Link>,\n    // ...a roditelj vlasnik dece. Svaki par je tako jedan krug.\n    children: Vec<Link>,\n}\n\n/// Nov folder, još bez ijedne veze. Brojač kreće od 1.\npub fn folder(name: &str, size: u64) -> Link {\n    Rc::new(RefCell::new(Folder {\n        name: name.to_string(),\n        size,\n        parent: None,\n        children: Vec::new(),\n    }))\n}\n\n/// Jedna grana stabla: dve veze, dva nova vlasnika.\npub fn attach(parent: &Link, child: &Link) {\n    parent.borrow_mut().children.push(Rc::clone(child));\n    child.borrow_mut().parent = Some(Rc::clone(parent));\n}\n\n/// Putanja od korena do foldera. Čita se odozdo, pa se na kraju obrne.\npub fn path(node: &Link) -> String {\n    let mut names = vec![node.borrow().name.clone()];\n    let mut above = node.borrow().parent.clone();\n    while let Some(folder) = above {\n        names.push(folder.borrow().name.clone());\n        // Svaki korak diže brojač sledećem, i spušta ga prethodnom.\n        above = folder.borrow().parent.clone();\n    }\n    names.reverse();\n    names.join(\"/\")\n}\n\n/// Veličina foldera zajedno sa svim što je ispod njega.\npub fn total(node: &Link) -> u64 {\n    let folder = node.borrow();\n    folder.size + folder.children.iter().map(total).sum::<u64>()\n}\n\n/// Ručno prekidanje krugova u celom podstablu. Mora da se pozove pre\n/// puštanja korena; ništa u programu na to ne podseća.\npub fn dismantle(node: &Link) {\n    let mut folder = node.borrow_mut();\n    folder.parent = None;\n    folder.children.iter().for_each(dismantle);\n}\n\n/// Ime, veličina i redni broj roditelja u spisku.\npub type Item<'a> = (&'a str, u64, Option<usize>);\n\n/// Putanja do izabranog foldera i zbir celog stabla.\npub fn run(list: &[Item], pick: usize) -> (String, u64) {\n    let mut all: Vec<Link> = Vec::new();\n    for &(name, size, parent) in list {\n        let node = folder(name, size);\n        if let Some(above) = parent {\n            attach(&all[above], &node);\n        }\n        all.push(node);\n    }\n    let answer = (path(&all[pick]), total(&all[0]));\n    // Program pušta sve što drži. Folderi i dalje drže jedni druge.\n    drop(all);\n    answer\n}\n",
  "rc_weak": "use std::cell::RefCell;\nuse std::rc::{Rc, Weak};\n\npub type Link = Rc<RefCell<Folder>>;\n\npub struct Folder {\n    name: String,\n    size: u64,\n    // Dete samo zna gde je roditelj, i ne drži ga u životu.\n    parent: Weak<RefCell<Folder>>,\n    // Roditelj je vlasnik dece. Vlasništvo ide samo nadole.\n    children: Vec<Link>,\n}\n\n/// Nov folder, još bez ijedne veze. Brojač kreće od 1.\npub fn folder(name: &str, size: u64) -> Link {\n    Rc::new(RefCell::new(Folder {\n        name: name.to_string(),\n        size,\n        parent: Weak::new(),\n        children: Vec::new(),\n    }))\n}\n\n/// Jedna grana stabla: dve veze, a samo jedan nov vlasnik.\npub fn attach(parent: &Link, child: &Link) {\n    parent.borrow_mut().children.push(Rc::clone(child));\n    child.borrow_mut().parent = Rc::downgrade(parent);\n}\n\n/// Putanja od korena do foldera. Čita se odozdo, pa se na kraju obrne.\npub fn path(node: &Link) -> String {\n    let mut names = vec![node.borrow().name.clone()];\n    let mut above = node.borrow().parent.upgrade();\n    while let Some(folder) = above {\n        names.push(folder.borrow().name.clone());\n        // Nema roditelja, ili ga više nema: oba puta se dobije `None`.\n        above = folder.borrow().parent.upgrade();\n    }\n    names.reverse();\n    names.join(\"/\")\n}\n\n/// Veličina foldera zajedno sa svim što je ispod njega.\npub fn total(node: &Link) -> u64 {\n    let folder = node.borrow();\n    folder.size + folder.children.iter().map(total).sum::<u64>()\n}\n\n/// Ime, veličina i redni broj roditelja u spisku.\npub type Item<'a> = (&'a str, u64, Option<usize>);\n\n/// Putanja do izabranog foldera i zbir celog stabla.\npub fn run(list: &[Item], pick: usize) -> (String, u64) {\n    let mut all: Vec<Link> = Vec::new();\n    for &(name, size, parent) in list {\n        let node = folder(name, size);\n        if let Some(above) = parent {\n            attach(&all[above], &node);\n        }\n        all.push(node);\n    }\n    let answer = (path(&all[pick]), total(&all[0]));\n    // Program pušta sve što drži. Koren ostaje bez vlasnika, pa nestaje\n    // prvi, a za njim ostali.\n    drop(all);\n    answer\n}\n"
 },
 "bench": {
  "obilazak_uredno": [
   {
    "n": 100,
    "rc_cycle": 1463,
    "arena": 1047.3,
    "rc_weak": 1194
   },
   {
    "n": 1000,
    "rc_cycle": 12441.8,
    "arena": 10470.4,
    "rc_weak": 12153
   },
   {
    "n": 10000,
    "rc_cycle": 123317.3,
    "arena": 104058.4,
    "rc_weak": 119956.8
   },
   {
    "n": 100000,
    "rc_cycle": 2013845.5,
    "arena": 1310717.8,
    "rc_weak": 1965796.7
   },
   {
    "n": 1000000,
    "rc_cycle": 26481409,
    "arena": 15040915,
    "rc_weak": 25940026
   }
  ],
  "obilazak_mesano": [
   {
    "n": 100,
    "rc_cycle": 1323.5,
    "arena": 1187,
    "rc_weak": 1301.5
   },
   {
    "n": 1000,
    "rc_cycle": 13874.7,
    "arena": 12429.3,
    "rc_weak": 13604.9
   },
   {
    "n": 10000,
    "rc_cycle": 181826.1,
    "arena": 174190.3,
    "rc_weak": 181011
   },
   {
    "n": 100000,
    "rc_cycle": 4629414,
    "arena": 2096359,
    "rc_weak": 4533038
   },
   {
    "n": 1000000,
    "rc_cycle": 104665690,
    "arena": 77612937,
    "rc_weak": 105752577
   }
  ],
  "pravljenje_uredno": [
   {
    "n": 100,
    "rc_cycle": 8849.4,
    "arena": 4209.6,
    "rc_weak": 9054.2
   },
   {
    "n": 1000,
    "rc_cycle": 88347.3,
    "arena": 49099.5,
    "rc_weak": 90706.6
   },
   {
    "n": 10000,
    "rc_cycle": 807349.2,
    "arena": 494696.6,
    "rc_weak": 828370.3
   },
   {
    "n": 100000,
    "rc_cycle": 8573997,
    "arena": 3725292.5,
    "rc_weak": 8760884
   },
   {
    "n": 1000000,
    "rc_cycle": 103902152,
    "arena": 44431562,
    "rc_weak": 105777090
   }
  ],
  "pravljenje_mesano": [
   {
    "n": 100,
    "rc_cycle": 7825.2,
    "arena": 4275.8,
    "rc_weak": 8025.7
   },
   {
    "n": 1000,
    "rc_cycle": 83562.2,
    "arena": 45231.9,
    "rc_weak": 84846
   },
   {
    "n": 10000,
    "rc_cycle": 864721,
    "arena": 385755.4,
    "rc_weak": 858377.3
   },
   {
    "n": 100000,
    "rc_cycle": 9785545,
    "arena": 4569772,
    "rc_weak": 9826191
   },
   {
    "n": 1000000,
    "rc_cycle": 220894508,
    "arena": 134026165,
    "rc_weak": 221831663
   }
  ],
  "oslobadjanje_uredno": [
   {
    "n": 100,
    "rc_cycle": null,
    "arena": 1517.4,
    "rc_weak": 2807.7
   },
   {
    "n": 1000,
    "rc_cycle": null,
    "arena": 15671.6,
    "rc_weak": 27997.6
   },
   {
    "n": 10000,
    "rc_cycle": null,
    "arena": 160197.3,
    "rc_weak": 279543.6
   },
   {
    "n": 100000,
    "rc_cycle": null,
    "arena": 1377203,
    "rc_weak": 3611736
   },
   {
    "n": 1000000,
    "rc_cycle": null,
    "arena": 13744445,
    "rc_weak": 44046056
   }
  ],
  "oslobadjanje_mesano": [
   {
    "n": 100,
    "rc_cycle": null,
    "arena": 878.9,
    "rc_weak": 2951.4
   },
   {
    "n": 1000,
    "rc_cycle": null,
    "arena": 16253.7,
    "rc_weak": 30171.5
   },
   {
    "n": 10000,
    "rc_cycle": null,
    "arena": 175252.4,
    "rc_weak": 392756.6
   },
   {
    "n": 100000,
    "rc_cycle": null,
    "arena": 1953482,
    "rc_weak": 7949577
   },
   {
    "n": 1000000,
    "rc_cycle": null,
    "arena": 36793252,
    "rc_weak": 162024033
   }
  ],
  "memorija": [
   {
    "n": 1000000,
    "rc_cycle": 121.2,
    "arena": 80.8,
    "rc_weak": 121.1
   }
  ],
  "dubina": [
   {
    "n": 2097152,
    "arena": 10000000,
    "rc_weak": 32428
   }
  ]
 },
 "concepts": []
};
