// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "change_top": "use std::collections::BinaryHeap;\n\npub fn run(nums: &[i32]) -> String {\n    let mut heap = BinaryHeap::from(nums.to_vec());\n    if let Some(mut top) = heap.peek_mut() {\n        // Na vrhu je sada najmanji broj.\n        *top = 0;\n    }\n    format!(\"{:?}\", heap.as_slice())\n}\n",
  "children": "use std::collections::BinaryHeap;\n\npub fn run(nums: &[i32]) -> String {\n    let heap = BinaryHeap::from(nums.to_vec());\n    let a = heap.as_slice();\n    let mut i = 0;\n    // Dok postoji bar levo dete, siđi u veće od dva.\n    while 2 * i + 1 < a.len() {\n        let left = 2 * i + 1;\n        let right = left + 1;\n        let go_right = right < a.len() && a[right] > a[left];\n        i = if go_right { right } else { left };\n    }\n    let parent = (i - 1) / 2;\n    format!(\"dno {i}, roditelj {parent}\")\n}\n",
  "from_vec": "use std::collections::BinaryHeap;\n\npub fn run(nums: &[i32]) -> String {\n    let list = nums.to_vec();\n    // Preuzima blok, i samo ispremešta brojeve u njemu.\n    let heap = BinaryHeap::from(list);\n    let order = heap.into_vec();\n    format!(\"{order:?}\")\n}\n",
  "pushing": "use std::collections::BinaryHeap;\n\npub fn run(nums: &[i32]) -> String {\n    let mut heap = BinaryHeap::from(nums.to_vec());\n    // Blok je pun, a 99 je veće od svih.\n    heap.push(99);\n    format!(\"{:?}\", heap.as_slice())\n}\n",
  "sorted": "use std::collections::BinaryHeap;\n\npub fn run(nums: &[i32]) -> String {\n    let heap = BinaryHeap::from(nums.to_vec());\n    // Treći u nizu, a ne treći po veličini.\n    let third = heap.iter().nth(2).copied().unwrap_or(0);\n    let sorted = heap.into_sorted_vec();\n    format!(\"{third}, {sorted:?}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let nums = [20, 70, 10, 60, 90, 40];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&nums);\n\n    println!(\"{nums:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
