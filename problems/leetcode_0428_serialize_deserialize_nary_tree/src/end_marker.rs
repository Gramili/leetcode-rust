//! Čvor, pa sva njegova deca, pa oznaka kraja: `1,3,5,#,#,2,#,#,`.

use leetcode_types::NaryNode;
use std::cell::RefCell;
use std::fmt::Write;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {
        fn put(node: &Rc<RefCell<NaryNode>>, out: &mut String) {
            let node = node.borrow();
            // Upis pravo u tekst; u String uvek uspeva.
            write!(out, "{},", node.val).unwrap();
            for child in &node.children {
                put(child, out);
            }
            // Bez ovoga bi čitač i sledećeg brata uzeo za dete.
            out.push_str("#,");
        }

        let mut out = String::new();
        // Prazno stablo je prazan tekst.
        if let Some(root) = &root {
            put(root, &mut out);
        }
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {
        type Parts<'a, 'b> = &'a mut std::str::Split<'b, char>;

        // Svi pozivi troše isti iterator, pa svaki nastavlja tamo gde je
        // prethodni stao.
        fn read(parts: Parts) -> Option<Rc<RefCell<NaryNode>>> {
            // Taraba nije broj, pa parse ne uspe, a upitnik vrati None.
            let val = parts.next()?.parse().ok()?;
            let mut node = NaryNode::new(val);
            // Dece ima dok čitanje ne naiđe na tarabu ovog čvora.
            while let Some(child) = read(parts) {
                node.children.push(child);
            }
            Some(Rc::new(RefCell::new(node)))
        }

        read(&mut data.split(','))
    }
}
