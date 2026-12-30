//! Prozor promenljive širine u kom nijedno slovo nije suvišno. Kad naraste
//! do dužine obrasca, on je anagram.

pub fn find_anagrams(s: String, p: String) -> Vec<i32> {
    let text = s.as_bytes();
    // koliko primeraka svakog slova prozor još sme da primi
    let mut room = [0_i32; 26];
    for byte in p.bytes() {
        room[usize::from(byte - b'a')] += 1;
    }
    let mut start = 0;
    let mut found = Vec::new();
    for (end, &byte) in (1..).zip(text) {
        let letter = usize::from(byte - b'a');
        room[letter] -= 1;
        // višak može da bude samo novo slovo: levi kraj izbacuje redom,
        // dok ne izbaci jedan raniji primerak, ili baš njega
        while room[letter] < 0 {
            room[usize::from(text[start] - b'a')] += 1;
            start += 1;
        }
        // bez viška, a dug kao p: ne može ni da fali nijedno
        if end - start == p.len() {
            found.push(start as i32);
        }
    }
    found
}
