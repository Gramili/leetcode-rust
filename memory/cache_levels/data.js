// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_order": "/// Cela keš linija: veza, i naziv koji obilazak ne čita.\n#[repr(align(64))]\npub struct Slot {\n    pub next: usize,\n    pub name: [u8; 56],\n}\n\n/// Isti oblik, samo svaki član vodi na susedni.\npub fn build(n: usize) -> Vec<Slot> {\n    let new = |next| Slot {\n        next,\n        name: [b'-'; 56],\n    };\n    (0..n).map(|i| new((i + 1) % n)).collect()\n}\n\n/// Zbir mesta na koja se stiglo, posle zadatog broja skokova.\npub fn walk(ring: &[Slot], steps: usize) -> usize {\n    let (mut at, mut total) = (0, 0);\n    for _ in 0..steps {\n        total += at;\n        // Kuda dalje, zna se tek kad ovaj član stigne.\n        at = ring[at].next;\n    }\n    total\n}\n\npub fn run(n: usize) -> usize {\n    let ring = build(n);\n    walk(&ring, 2 * n)\n}\n",
  "in_parts": "/// Cela keš linija: broj, i naziv koji račun ne dira.\n#[repr(align(64))]\npub struct Item {\n    pub value: u64,\n    pub name: [u8; 56],\n}\n\npub fn build(n: usize) -> Vec<Item> {\n    let new = |value| Item {\n        value,\n        name: [b'-'; 56],\n    };\n    (0..n as u64).map(new).collect()\n}\n\n/// Svaki član prođe kroz `rounds` koraka računa.\npub fn process(items: &mut [Item], size: usize, rounds: usize) {\n    for part in items.chunks_mut(size) {\n        // Svi koraci nad ovim delom, pa tek onda sledeći.\n        for _round in 0..rounds {\n            for item in part.iter_mut() {\n                item.value = item.value.wrapping_mul(3) + 1;\n            }\n        }\n    }\n}\n\npub fn run(n: usize) -> u64 {\n    let mut items = build(n);\n    process(&mut items, 2, 2);\n    items.iter().map(|item| item.value).sum()\n}\n",
  "links_only": "/// Samo veze, po 4 bajta. Nazivi bi bili u drugom nizu.\npub fn build(n: usize) -> Vec<u32> {\n    let mut ring: Vec<u32> = (0..n as u32).collect();\n    let mut seed = 3u32;\n    for i in (1..n).rev() {\n        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);\n        // Isti brojevi, pa i isti krug kao u prvom programu.\n        let j = (u64::from(seed) * i as u64) >> 32;\n        ring.swap(i, j as usize);\n    }\n    ring\n}\n\n/// Zbir mesta na koja se stiglo, posle zadatog broja skokova.\npub fn walk(ring: &[u32], steps: usize) -> usize {\n    let (mut at, mut total) = (0, 0);\n    for _ in 0..steps {\n        total += at;\n        // Šesnaest veza u liniji, umesto jedne.\n        at = ring[at] as usize;\n    }\n    total\n}\n\npub fn run(n: usize) -> usize {\n    let ring = build(n);\n    walk(&ring, 2 * n)\n}\n",
  "random_ring": "/// Cela keš linija: veza, i naziv koji obilazak ne čita.\n#[repr(align(64))]\npub struct Slot {\n    pub next: usize,\n    pub name: [u8; 56],\n}\n\n/// Jedan krug kroz sve članove, izmešanim redom.\npub fn build(n: usize) -> Vec<Slot> {\n    let new = |next| Slot {\n        next,\n        name: [b'-'; 56],\n    };\n    let mut ring: Vec<Slot> = (0..n).map(new).collect();\n    let mut seed = 3u32;\n    for i in (1..n).rev() {\n        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);\n        // Uvek je j < i, pa zamene daju tačno jedan krug.\n        let j = (u64::from(seed) * i as u64) >> 32;\n        ring.swap(i, j as usize);\n    }\n    ring\n}\n\n/// Zbir mesta na koja se stiglo, posle zadatog broja skokova.\npub fn walk(ring: &[Slot], steps: usize) -> usize {\n    let (mut at, mut total) = (0, 0);\n    for _ in 0..steps {\n        total += at;\n        // Kuda dalje, zna se tek kad ovaj član stigne.\n        at = ring[at].next;\n    }\n    total\n}\n\npub fn run(n: usize) -> usize {\n    let ring = build(n);\n    walk(&ring, 2 * n)\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 8;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {
  "krug": [
   {
    "n": 128,
    "random_ring": 200.1,
    "in_order": 199.9,
    "links_only": 160.5,
    "in_parts": 54.8,
    "whole": 54.9
   },
   {
    "n": 512,
    "random_ring": 900.3,
    "in_order": 894.2,
    "links_only": 671.8,
    "in_parts": 224.9,
    "whole": 217.9
   },
   {
    "n": 1024,
    "random_ring": 3570.2,
    "in_order": 3565.1,
    "links_only": 1350.1,
    "in_parts": 597.8,
    "whole": 1755.8
   },
   {
    "n": 4096,
    "random_ring": 20385.3,
    "in_order": 15505,
    "links_only": 5441.9,
    "in_parts": 2472.1,
    "whole": 7851.7
   },
   {
    "n": 16384,
    "random_ring": 192631.3,
    "in_order": 67254.3,
    "links_only": 37895.3,
    "in_parts": 10925.3,
    "whole": 39509
   },
   {
    "n": 65536,
    "random_ring": 906362.1,
    "in_order": 273963.5,
    "links_only": 281664.2,
    "in_parts": 43975.2,
    "whole": 159493.3
   },
   {
    "n": 131072,
    "random_ring": 3685509,
    "in_order": 654334.8,
    "links_only": 1025754.3,
    "in_parts": 95327,
    "whole": 368920.6
   },
   {
    "n": 262144,
    "random_ring": 21107860,
    "in_order": 1915643.4,
    "links_only": 2624549.9,
    "in_parts": 315039.1,
    "whole": 1846473.4
   },
   {
    "n": 1048576,
    "random_ring": 91423816,
    "in_order": 7949188,
    "links_only": 13690312.5,
    "in_parts": 1486616.4,
    "whole": 9190451
   }
  ]
 },
 "concepts": []
};
