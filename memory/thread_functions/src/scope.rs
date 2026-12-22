use std::thread;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let (mut len, mut vowels) = (0, 0);
    thread::scope(|scope| {
        scope.spawn(|| len = s.len());
        scope.spawn(|| vowels = s.matches(['a', 'e', 'i', 'o', 'u']).count());
    }); // ovde se čekaju obe niti
    format!("{s} {len} {vowels}")
}
