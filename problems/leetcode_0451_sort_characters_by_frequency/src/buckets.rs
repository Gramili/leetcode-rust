//! Znak ide u kantu čiji je redni broj njegov broj pojavljivanja, a kante
//! se čitaju od poslednje.

pub fn frequency_sort(s: String) -> String {
    let mut text = s.into_bytes();
    // Znaci su slova i cifre, pa je svaki kod manji od 128.
    let mut count = [0_u32; 128];
    for &c in &text {
        count[c as usize] += 1;
    }
    // Dovoljno je kanti do najvećeg broja pojavljivanja, ne do dužine.
    let most = count.iter().copied().max().unwrap_or(0);
    let mut buckets = vec![Vec::new(); most as usize + 1];
    // Od '0' do 'z' su sve cifre i slova; ostali imaju nulu.
    for c in b'0'..=b'z' {
        let times = count[c as usize] as usize;
        if times > 0 {
            buckets[times].push(c);
        }
    }
    // Ulaz više ne treba, pa odgovor ide u istu memoriju.
    text.clear();
    for (times, letters) in buckets.iter().enumerate().rev() {
        for &c in letters {
            text.resize(text.len() + times, c);
        }
    }
    String::from_utf8(text).unwrap()
}
