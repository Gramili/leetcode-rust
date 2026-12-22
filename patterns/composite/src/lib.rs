//! Composite (GoF, Structural): folder i fajl odgovaraju na isto pitanje,
//! „koliko zauzimaš“. Isti primer sa petljom po nivou, sa trait objektima
//! i sa enum-om.

pub mod composite;
pub mod levels;
pub mod tree;

#[cfg(test)]
mod tests {
    use super::composite::{Entry, summary};
    use super::tree::Node;
    use super::{composite, levels};

    fn file(name: &str, size: u32) -> Node {
        let name = name.to_string();
        Node::File { name, size }
    }

    fn folder(name: &str, children: Vec<Node>) -> Node {
        let name = name.to_string();
        Node::Folder { name, children }
    }

    /// Isto stablo u obliku za drugo rešenje.
    fn boxed(node: &Node) -> Box<dyn Entry> {
        match node.clone() {
            Node::File { name, size } => Box::new(composite::File { name, size }),
            Node::Folder { name, children } => {
                let children = children.iter().map(boxed).collect();
                Box::new(composite::Folder { name, children })
            }
        }
    }

    /// Isto stablo u obliku za prvo rešenje; koren mora da bude folder.
    fn split(name: &str, children: &[Node]) -> levels::Folder {
        let mut out = levels::Folder {
            name: name.to_string(),
            files: Vec::new(),
            folders: Vec::new(),
        };
        for child in children {
            match child.clone() {
                Node::File { name, size } => out.files.push(levels::File { name, size }),
                Node::Folder { name, children } => out.folders.push(split(&name, &children)),
            }
        }
        out
    }

    /// Primer sa stranice: fajlovi u test/ su za petlju preduboko.
    #[test]
    fn page_example() {
        let children = vec![
            file("README", 3),
            folder(
                "src",
                vec![
                    file("main", 12),
                    folder("test", vec![file("a", 5), file("b", 7)]),
                ],
            ),
            folder("slike", vec![file("logo", 20)]),
        ];
        assert_eq!(levels::total_size(&split("projekat", &children)), 35);
        let root = folder("projekat", children);
        assert_eq!(root.size(), 47);
        assert_eq!(boxed(&root).size(), 47);
        assert_eq!(root.largest(), Some(("logo", 20)));
    }

    #[test]
    fn leaf_and_empty_folder() {
        assert_eq!(summary(&*boxed(&file("a", 4))), "zauzeto: 4 KB");
        assert_eq!(folder("prazan", vec![]).size(), 0);
        assert_eq!(folder("prazan", vec![]).largest(), None);
    }

    /// Pravilna stabla raznih dubina: rekurzija broji svaki list.
    #[test]
    fn any_depth() {
        let mut node = file("x", 1);
        for depth in 1..=8 {
            node = folder("f", vec![node.clone(), node]);
            assert_eq!(node.size(), 1 << depth);
            assert_eq!(boxed(&node).size(), 1 << depth);
        }
    }

    /// Nova vrsta stavke ulazi u stari folder bez ijedne izmene.
    #[test]
    fn foreign_entry() {
        struct Zip(Box<dyn Entry>);
        impl Entry for Zip {
            fn size(&self) -> u32 {
                self.0.size() / 2
            }
        }
        let inner = boxed(&folder("docs", vec![file("a", 30), file("b", 10)]));
        let root = composite::Folder {
            name: "r".to_string(),
            children: vec![Box::new(Zip(inner)), boxed(&file("c", 1))],
        };
        assert_eq!(root.size(), 21);
    }

    /// Zamka sa slike: deljeni folder se broji onoliko puta koliko se
    /// do njega stiže.
    #[test]
    fn shared_folder_is_counted_twice() {
        use std::collections::HashSet;
        use std::rc::Rc;
        struct Dir {
            own: u32,
            children: Vec<Rc<Dir>>,
        }
        fn size(dir: &Dir) -> u32 {
            dir.own + dir.children.iter().map(|c| size(c)).sum::<u32>()
        }
        fn once(dir: &Rc<Dir>, seen: &mut HashSet<*const Dir>) -> u32 {
            if !seen.insert(Rc::as_ptr(dir)) {
                return 0;
            }
            dir.own + dir.children.iter().map(|c| once(c, seen)).sum::<u32>()
        }
        let leaf = |own| {
            Rc::new(Dir {
                own,
                children: vec![],
            })
        };
        let photos = leaf(20);
        let dir = |own, children| Rc::new(Dir { own, children });
        let root = dir(0, vec![dir(5, vec![photos.clone()]), dir(3, vec![photos])]);
        assert_eq!(size(&root), 48);
        assert_eq!(once(&root, &mut HashSet::new()), 28);
    }

    /// `Debug` za `Vec` pita svaki element, pa ugnežđenje radi samo.
    #[test]
    fn debug_of_a_vec_is_a_composite() {
        let nested = vec![vec![Some(1), None], vec![]];
        assert_eq!(format!("{nested:?}"), "[[Some(1), None], []]");
    }
}
