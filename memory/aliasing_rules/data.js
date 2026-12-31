// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cells": "use std::cell::Cell;\n\npub fn run(n: u32) -> u32 {\n    let price = Cell::new(n);\n    sum(&price, &price)\n}\n\n#[inline(never)]\npub fn sum(a: &Cell<u32>, b: &Cell<u32>) -> u32 {\n    let first = a.get();\n    b.set(b.get() + 1);\n    // Cell u tipu kaže da drugi pogled sme da piše.\n    let second = a.get();\n    first + second\n}\n",
  "lost_write": "pub fn run(n: u32) -> u32 {\n    let price = n;\n    let mut total = 99;\n    fill(&mut total, &price);\n    total\n}\n\n#[inline(never)]\npub fn fill(sum: &mut u32, item: &u32) {\n    // Ovu nulu niko ne stigne da pročita.\n    *sum = 0;\n    *sum += *item;\n}\n",
  "one_read": "pub fn run(n: u32) -> u32 {\n    let mut price = n;\n    let mut stock = 5;\n    sum(&mut price, &mut stock)\n}\n\n#[inline(never)]\npub fn sum(a: &mut u32, b: &mut u32) -> u32 {\n    let first = *a;\n    *b += 1;\n    // Može li upis u b da promeni a? Potpis kaže: ne može.\n    let second = *a;\n    first + second\n}\n",
  "raw": "pub fn run(n: u32) -> u32 {\n    let mut price = n;\n    let p = &raw mut price;\n    // Ispravno: price postoji, i niko drugi ga ne gleda.\n    unsafe { sum(p, p) }\n}\n\n/// # Safety\n/// Obe adrese vode do živog broja. Smeju da budu iste.\n#[inline(never)]\npub unsafe fn sum(a: *mut u32, b: *mut u32) -> u32 {\n    let first = unsafe { *a };\n    unsafe { *b += 1 };\n    // Ovde obećanja nema, pa se broj čita ponovo.\n    let second = unsafe { *a };\n    first + second\n}\n",
  "tricked": "// NE POKREĆI: poziv sum je nedefinisano ponašanje.\npub fn run(n: u32) -> u32 {\n    let mut price = n;\n    let p = &raw mut price;\n    // Prevodi se bez upozorenja, a potpis funkcije laže.\n    unsafe { sum(&mut *p, &mut *p) }\n}\n\n#[inline(never)]\npub fn sum(a: &mut u32, b: &mut u32) -> u32 {\n    let first = *a;\n    *b += 1;\n    let second = *a;\n    first + second\n}\n",
  "same_twice": "pub fn run(n: u32) -> u32 {\n    let mut price = n;\n    sum(&mut price, &mut price)\n}\n\npub fn sum(a: &mut u32, b: &mut u32) -> u32 {\n    let first = *a;\n    *b += 1;\n    let second = *a;\n    first + second\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 20;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
