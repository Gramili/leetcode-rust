// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "copy_value": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn delete_node(root: Option<Rc<RefCell<TreeNode>>>, key: i32) -> Option<Rc<RefCell<TreeNode>>> {\n    type Tree = Option<Rc<RefCell<TreeNode>>>;\n\n    /// Najmanja vrednost: levo dokle god može.\n    fn smallest(node: &Rc<RefCell<TreeNode>>) -> i32 {\n        let node = node.borrow();\n        node.left.as_ref().map_or(node.val, smallest)\n    }\n\n    /// Prima podstablo i vraća isto to podstablo, bez ključa.\n    fn remove(spot: Tree, key: i32) -> Tree {\n        // Prazno mesto: ključa nema, i ništa se ne menja.\n        let link = spot?;\n        let mut node = link.borrow_mut();\n        if key < node.val {\n            // Dete se izvadi, obradi i vrati. Za to vreme je pozajmljen\n            // samo ovaj čvor, a dete slobodno uzima svoju pozajmicu.\n            node.left = remove(node.left.take(), key);\n        } else if key > node.val {\n            node.right = remove(node.right.take(), key);\n        } else if node.left.is_none() {\n            // Ovde upada i list: tada je i desno prazno.\n            return node.right.take();\n        } else if let Some(right) = &node.right {\n            // Sledbenik je prvi veći, pa red ostaje ispravan.\n            let next = smallest(right);\n            node.val = next;\n            // On nema levo dete, pa će se ovaj poziv završiti gore.\n            node.right = remove(node.right.take(), next);\n        } else {\n            return node.left.take();\n        }\n        drop(node);\n        Some(link)\n    }\n\n    remove(root, key)\n}\n",
  "hang_left": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn delete_node(root: Option<Rc<RefCell<TreeNode>>>, key: i32) -> Option<Rc<RefCell<TreeNode>>> {\n    // Obična pretraga, uz pamćenje poslednjeg čvora iznad.\n    let mut parent: Option<Rc<RefCell<TreeNode>>> = None;\n    let mut spot = root.clone();\n    let (left, right) = loop {\n        // Prazno mesto: ključa nema, pa se vraća isto stablo.\n        let Some(node) = spot else { return root };\n        let mut inner = node.borrow_mut();\n        if key == inner.val {\n            break (inner.left.take(), inner.right.take());\n        }\n        spot = if key < inner.val {\n            inner.left.clone()\n        } else {\n            inner.right.clone()\n        };\n        drop(inner);\n        parent = Some(node);\n    };\n\n    let top = if let Some(right) = right {\n        let mut lowest = Rc::clone(&right);\n        loop {\n            // Kopija veze, da pozajmica ne bi trajala do sledećeg kruga.\n            let Some(lower) = lowest.borrow().left.clone() else {\n                break;\n            };\n            lowest = lower;\n        }\n        // Sve levo je manje od svega desnog, pa ovde red ostaje ispravan.\n        lowest.borrow_mut().left = left;\n        Some(right)\n    } else {\n        left\n    };\n    let Some(parent) = parent else {\n        return top; // obrisan je koren, pa je vrh sada drugi čvor\n    };\n    let mut parent = parent.borrow_mut();\n    // Strana se zna po vrednosti: istim putem se i sišlo.\n    if key < parent.val {\n        parent.left = top;\n    } else {\n        parent.right = top;\n    }\n    root\n}\n",
  "relink": "use leetcode_types::TreeNode;\nuse std::cell::RefCell;\nuse std::rc::Rc;\n\npub fn delete_node(root: Option<Rc<RefCell<TreeNode>>>, key: i32) -> Option<Rc<RefCell<TreeNode>>> {\n    type Link = Rc<RefCell<TreeNode>>;\n\n    /// Spaja decu obrisanog čvora i vraća čvor koji staje na vrh.\n    fn join(left: Link, right: Link) -> Link {\n        // Silazi se levo; `above` je uvek roditelj čvora `next`.\n        let mut above = Rc::clone(&right);\n        let Some(mut next) = right.borrow().left.clone() else {\n            // Desno dete nema levo, pa je sledbenik ono samo.\n            right.borrow_mut().left = Some(left);\n            return right;\n        };\n        loop {\n            // Kopija veze, da pozajmica ne bi trajala do sledećeg kruga.\n            let Some(lower) = next.borrow().left.clone() else {\n                break;\n            };\n            above = next;\n            next = lower;\n        }\n        // Na mesto sledbenika dolazi ono što je bilo desno od njega.\n        above.borrow_mut().left = next.borrow_mut().right.take();\n        next.borrow_mut().left = Some(left);\n        next.borrow_mut().right = Some(right);\n        next\n    }\n\n    // Obična pretraga, uz pamćenje poslednjeg čvora iznad.\n    let mut parent: Option<Link> = None;\n    let mut spot = root.clone();\n    let (left, right) = loop {\n        // Prazno mesto: ključa nema, pa se vraća isto stablo.\n        let Some(node) = spot else { return root };\n        let mut inner = node.borrow_mut();\n        if key == inner.val {\n            break (inner.left.take(), inner.right.take());\n        }\n        spot = if key < inner.val {\n            inner.left.clone()\n        } else {\n            inner.right.clone()\n        };\n        drop(inner);\n        parent = Some(node);\n    };\n\n    let top = match (left, right) {\n        (Some(left), Some(right)) => Some(join(left, right)),\n        // Najviše jedno dete: ono se penje, ili mesto ostaje prazno.\n        (left, right) => left.or(right),\n    };\n    let Some(parent) = parent else {\n        return top; // obrisan je koren, pa je vrh sada drugi čvor\n    };\n    let mut parent = parent.borrow_mut();\n    // Strana se zna po vrednosti: istim putem se i sišlo.\n    if key < parent.val {\n        parent.left = top;\n    } else {\n        parent.right = top;\n    }\n    root\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 10,
    "copy_value": 74,
    "hang_left": 75.8,
    "relink": 63.3
   },
   {
    "n": 100,
    "copy_value": 95.8,
    "hang_left": 94.7,
    "relink": 95.8
   },
   {
    "n": 1000,
    "copy_value": 130.7,
    "hang_left": 124.8,
    "relink": 119.4
   },
   {
    "n": 10000,
    "copy_value": 200,
    "hang_left": 182.2,
    "relink": 171.9
   }
  ],
  "half": [
   {
    "n": 10,
    "copy_value": 51.4,
    "hang_left": 53.4,
    "relink": 51
   },
   {
    "n": 100,
    "copy_value": 80.5,
    "hang_left": 82.1,
    "relink": 76.4
   },
   {
    "n": 1000,
    "copy_value": 111.9,
    "hang_left": 123.2,
    "relink": 102.6
   },
   {
    "n": 10000,
    "copy_value": 185.6,
    "hang_left": 248.1,
    "relink": 163.3
   }
  ],
  "root": [
   {
    "n": 10,
    "copy_value": 40.3,
    "hang_left": 36.6,
    "relink": 38.3
   },
   {
    "n": 100,
    "copy_value": 57.8,
    "hang_left": 37.3,
    "relink": 45.9
   },
   {
    "n": 1000,
    "copy_value": 72.4,
    "hang_left": 37.1,
    "relink": 54.7
   },
   {
    "n": 10000,
    "copy_value": 93.2,
    "hang_left": 42.4,
    "relink": 64.7
   }
  ],
  "used": [
   {
    "n": 10,
    "copy_value": 62.6,
    "hang_left": 73.5,
    "relink": 72.8
   },
   {
    "n": 100,
    "copy_value": 114.3,
    "hang_left": 133.1,
    "relink": 113.5
   },
   {
    "n": 1000,
    "copy_value": 155,
    "hang_left": 283.3,
    "relink": 142.9
   },
   {
    "n": 10000,
    "copy_value": 251.9,
    "hang_left": 1823.4,
    "relink": 234.9
   }
  ],
  "chain": [
   {
    "n": 10,
    "copy_value": 73.3,
    "hang_left": 72,
    "relink": 70.1
   },
   {
    "n": 100,
    "copy_value": 341.3,
    "hang_left": 241.7,
    "relink": 236.2
   },
   {
    "n": 1000,
    "copy_value": 3828.8,
    "hang_left": 2091.2,
    "relink": 2099.2
   },
   {
    "n": 10000,
    "copy_value": 59834.2,
    "hang_left": 28398.3,
    "relink": 28013
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Tree successor",
     "sledbenik-u-stablu.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "borrow and borrow_mut",
     "borrow-i-borrow-mut.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Rc and RefCell",
     "rc-i-refcell.html"
    ],
    [
     "take",
     "take.html"
    ]
   ]
  ]
 ]
};
