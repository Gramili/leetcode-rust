//! Arena indices instead of `Rc<RefCell>`: stablo foldera sa vezom ka
//! roditelju. Jake veze u oba smera cure, `Weak` nagore ne curi, a u areni
//! su veze redni brojevi u jednom nizu.
//!
//! Veza nagore kao obična referenca ne prolazi čim stablo treba menjati:
//!
//! ```compile_fail,E0502
//! struct Folder<'a> {
//!     parent: Option<&'a Folder<'a>>,
//!     children: Vec<Folder<'a>>,
//! }
//! let mut disk = Folder { parent: None, children: vec![] };
//! let app = Folder { parent: Some(&disk), children: vec![] };
//! disk.children.push(app);
//! println!("{}", disk.children[0].parent.is_some());
//! ```
//!
//! Dodavanje u niz dok se kroz njega prolazi takođe ne prolazi, a isto to
//! sa `RefCell` se prevede i padne u radu (test `double_borrow_panics`):
//!
//! ```compile_fail,E0502
//! let mut nodes = vec![1, 2, 3];
//! for node in &nodes {
//!     nodes.push(*node);
//! }
//! ```
//!
//! `Rc` ne sme u drugu nit:
//!
//! ```compile_fail,E0277
//! let node = std::rc::Rc::new(5);
//! std::thread::spawn(move || println!("{node}"));
//! ```

pub mod arena;
pub mod rc_cycle;
pub mod rc_weak;

#[cfg(test)]
mod tests {
    use super::arena::Item;
    use super::{arena, rc_cycle, rc_weak};
    use std::cell::RefCell;
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::rc::{Rc, Weak};

    const PAGE: [Item; 5] = [
        ("disk", 5, None),
        ("app", 10, Some(0)),
        ("src", 20, Some(1)),
        ("docs", 15, Some(1)),
        ("main", 40, Some(2)),
    ];

    /// Stablo od n foldera; svaki dobija nekog ranijeg za roditelja.
    fn sample(n: usize, seed: usize) -> Vec<Item<'static>> {
        let parent = |i: usize| (i > 0).then(|| (i * 7 + seed * 13) % i);
        (0..n).map(|i| ("f", i as u64, parent(i))).collect()
    }

    /// Sva tri rešenja prave isto stablo; slabe veze ostaju kao svedoci.
    fn cycle(list: &[Item]) -> Vec<rc_cycle::Link> {
        let mut all = Vec::new();
        for &(name, size, parent) in list {
            let node = rc_cycle::folder(name, size);
            if let Some(above) = parent {
                rc_cycle::attach(&all[above], &node);
            }
            all.push(node);
        }
        all
    }

    fn weak(list: &[Item]) -> Vec<rc_weak::Link> {
        let mut all = Vec::new();
        for &(name, size, parent) in list {
            let node = rc_weak::folder(name, size);
            if let Some(above) = parent {
                rc_weak::attach(&all[above], &node);
            }
            all.push(node);
        }
        all
    }

    fn witnesses<T>(all: &[Rc<T>]) -> Vec<Weak<T>> {
        all.iter().map(Rc::downgrade).collect()
    }

    fn counts<T>(all: &[Weak<T>]) -> Vec<usize> {
        all.iter().map(Weak::strong_count).collect()
    }

    #[test]
    fn page_example() {
        let expected = ("disk/app/src/main".to_string(), 90);
        assert_eq!(rc_cycle::run(&PAGE, 4), expected);
        assert_eq!(arena::run(&PAGE, 4), expected);
        assert_eq!(rc_weak::run(&PAGE, 4), expected);
    }

    #[test]
    fn all_agree() {
        for n in 1..40 {
            let list = sample(n, n % 5);
            for pick in 0..n {
                let expected = arena::run(&list, pick);
                assert_eq!(rc_cycle::run(&list, pick), expected);
                assert_eq!(rc_weak::run(&list, pick), expected);
            }
        }
    }

    /// Brojevi sa slike: dok program drži ručke, i pošto ih pusti.
    #[test]
    fn cycle_leaks() {
        let all = cycle(&PAGE);
        let seen = witnesses(&all);
        assert_eq!(counts(&seen), [2, 4, 3, 2, 2]);
        drop(all);
        // Koren ostaje na 1, jer ga drži njegovo dete. Ništa nije nestalo.
        assert_eq!(counts(&seen), [1, 3, 2, 1, 1]);
        assert!(seen.iter().all(|node| node.upgrade().is_some()));
    }

    /// Ručni lek radi, ako se neko seti da ga pozove.
    #[test]
    fn dismantle_frees_everything() {
        let all = cycle(&PAGE);
        let seen = witnesses(&all);
        rc_cycle::dismantle(&all[0]);
        drop(all);
        assert_eq!(counts(&seen), [0; 5]);
    }

    /// Jedan folder nema sa kim da napravi krug.
    #[test]
    fn single_folder_is_freed() {
        let all = cycle(&PAGE[..1]);
        let seen = witnesses(&all);
        drop(all);
        assert_eq!(counts(&seen), [0]);
    }

    #[test]
    fn weak_parent_is_freed() {
        let all = weak(&PAGE);
        let seen = witnesses(&all);
        assert_eq!(counts(&seen), [1, 2, 2, 2, 2]);
        drop(all);
        assert_eq!(counts(&seen), [0; 5]);
    }

    /// Ko zadrži samo list, ostaje bez roditelja, i putanja je kraća.
    #[test]
    fn weak_parent_can_vanish() {
        let mut all = weak(&PAGE);
        let main = all.pop().unwrap();
        assert_eq!(rc_weak::path(&main), "disk/app/src/main");
        drop(all);
        assert_eq!(rc_weak::path(&main), "main");
    }

    /// Poruka sa stranice: čitanje i izmena iste vrednosti se preklope.
    #[test]
    fn double_borrow_panics() {
        let node = Rc::new(RefCell::new(vec![1, 2, 3]));
        let twice = catch_unwind(AssertUnwindSafe(|| {
            for size in node.borrow().iter() {
                node.borrow_mut().push(*size);
            }
        }));
        let message = twice.unwrap_err();
        let text = message.downcast_ref::<String>().cloned();
        let text = text.or_else(|| message.downcast_ref::<&str>().map(|t| t.to_string()));
        assert!(text.unwrap().contains("RefCell already borrowed"));
        assert!(node.try_borrow_mut().is_ok());
    }

    /// Broj iz jednog stabla radi i u drugom, i pokaže tuđ folder.
    #[test]
    fn foreign_index_is_accepted() {
        let (mut first, mut second) = (arena::Tree::default(), arena::Tree::default());
        let docs = first.add("docs", 1, None);
        second.add("tmp", 2, None);
        assert_eq!(first.path(docs), "docs");
        assert_eq!(second.path(docs), "tmp");
    }

    /// Veličine koje pominje stranica, na 64-bitnom računaru.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn link_sizes() {
        use std::num::NonZeroU32;
        assert_eq!(size_of::<arena::NodeId>(), 4);
        assert_eq!(size_of::<Option<arena::NodeId>>(), 8);
        assert_eq!(size_of::<Option<NonZeroU32>>(), 4);
        assert_eq!(size_of::<rc_cycle::Link>(), 8);
        assert_eq!(size_of::<Option<rc_cycle::Link>>(), 8);
        assert_eq!(size_of::<rc_cycle::Folder>(), 64);
        assert_eq!(size_of::<RefCell<rc_cycle::Folder>>(), 72);
    }

    /// `Tree` sme u drugu nit, i više niti sme da ga čita odjednom.
    #[test]
    fn arena_is_send() {
        fn shared<T: Send + Sync>() {}
        shared::<arena::Tree>();
        let mut tree = arena::Tree::default();
        let root = tree.add("disk", 5, None);
        let total = std::thread::spawn(move || tree.total(root)).join();
        assert_eq!(total.unwrap(), 5);
    }

    /// Lanac na stack-u od 2 MB: arena se oslobodi petljom, a lanac `Rc`
    /// rekurzijom, nivo po nivo. Ovde se proverava samo ono što prolazi;
    /// dubinu koja obara program traži `examples/bench.rs`.
    #[test]
    fn deep_chain() {
        let chain =
            |n: usize| -> Vec<Item> { (0..n).map(|i| ("f", 1, i.checked_sub(1))).collect() };
        let small = std::thread::Builder::new().stack_size(2 << 20);
        let work = move || {
            let mut tree = arena::Tree::default();
            let mut last = None;
            for (name, size, _) in chain(1_000_000) {
                last = Some(tree.add(name, size, last));
            }
            drop(tree);
            let mut all = weak(&chain(1_000));
            all.truncate(1);
            drop(all);
        };
        small.spawn(work).unwrap().join().unwrap();
    }

    /// Niz sa slobodnim mestima, bez provere i sa generacijom: oblik iz
    /// odeljka „Rešenje“ na stranici.
    mod reuse {
        #[derive(Clone, Copy, PartialEq, Eq, Debug)]
        struct NodeId {
            index: u32,
            generation: u32,
        }

        struct Slot {
            generation: u32,
            name: Option<String>,
        }

        #[derive(Default)]
        struct Arena {
            slots: Vec<Slot>,
            free: Vec<u32>,
        }

        impl Arena {
            fn add(&mut self, name: &str) -> NodeId {
                let name = Some(name.to_string());
                if let Some(index) = self.free.pop() {
                    let slot = &mut self.slots[index as usize];
                    slot.name = name;
                    let generation = slot.generation;
                    return NodeId { index, generation };
                }
                let index = self.slots.len() as u32;
                let generation = 0;
                self.slots.push(Slot { generation, name });
                NodeId { index, generation }
            }

            fn remove(&mut self, id: NodeId) -> Option<String> {
                let slot = self.slots.get_mut(id.index as usize)?;
                if slot.generation != id.generation {
                    return None;
                }
                let name = slot.name.take()?;
                slot.generation += 1;
                self.free.push(id.index);
                Some(name)
            }

            fn get(&self, id: NodeId) -> Option<&str> {
                let slot = self.slots.get(id.index as usize)?;
                if slot.generation != id.generation {
                    return None;
                }
                slot.name.as_deref()
            }

            /// Kao da `NodeId` ima samo broj mesta.
            fn unchecked(&self, index: u32) -> Option<&str> {
                self.slots[index as usize].name.as_deref()
            }
        }

        #[test]
        fn stale_index() {
            let mut arena = Arena::default();
            arena.add("app");
            let docs = arena.add("docs");
            arena.add("src");
            assert_eq!(arena.remove(docs).as_deref(), Some("docs"));
            assert_eq!((arena.get(docs), arena.unchecked(docs.index)), (None, None));
            // Nov folder dobija oslobođeno mesto.
            let tmp = arena.add("tmp");
            assert_eq!((tmp.index, tmp.generation), (1, 1));
            // Goli broj sada tiho pokazuje tuđ folder, a par ne.
            assert_eq!(arena.unchecked(docs.index), Some("tmp"));
            assert_eq!(arena.get(docs), None);
            assert_eq!(arena.get(tmp), Some("tmp"));
            assert_eq!(arena.remove(docs), None);
        }
    }
}
