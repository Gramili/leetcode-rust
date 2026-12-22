fn mark(words: &mut String) {
    words.push('!');
}

pub fn run(text: &str) -> String {
    let mut s = String::with_capacity(text.len() + 2);
    s.push_str(text);
    let r = &mut s;
    // Ovde prevodilac sam dopiše: mark(&mut *r).
    mark(r);
    // Zato r posle poziva i dalje važi.
    r.push('?');
    s
}
