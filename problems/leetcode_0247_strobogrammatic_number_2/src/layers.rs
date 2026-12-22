//! Od sredine ka spolja: svaki kraći broj se obloži parom cifara.

pub fn find_strobogrammatic(n: i32) -> Vec<String> {
    // parovi koji se naopačke pretvaraju jedan u drugi
    const PAIRS: [&str; 5] = ["00", "11", "69", "88", "96"];

    // sredina: ništa kod parnog n, a jedna cifra kod neparnog
    let (mut len, mut words) = if n % 2 == 0 {
        (0, vec![String::new()])
    } else {
        (1, vec!["0".to_string(), "1".to_string(), "8".to_string()])
    };
    while len < n {
        len += 2;
        // nula sme da bude unutra, ali ne i na početku celog broja
        let pairs = &PAIRS[usize::from(len == n)..];
        let mut longer = Vec::with_capacity(words.len() * pairs.len());
        for pair in pairs {
            let (front, back) = pair.split_at(1);
            for word in &words {
                let mut wrapped = String::with_capacity(n as usize);
                wrapped.push_str(front);
                wrapped.push_str(word);
                wrapped.push_str(back);
                longer.push(wrapped);
            }
        }
        // prethodni sloj više nije potreban
        words = longer;
    }
    words
}
