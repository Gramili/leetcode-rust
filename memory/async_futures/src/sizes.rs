use std::future::ready;

fn read(text: &str) -> [u8; 64] {
    let mut buf = [0; 64];
    buf[..text.len()].copy_from_slice(text.as_bytes());
    buf
}

async fn wide(text: &str) -> usize {
    let buf = read(text);
    let n = buf.iter().filter(|b| **b != 0).count();
    // buf više ne treba, ali njegov blok još traje.
    ready(()).await;
    n
}

async fn slim(text: &str) -> usize {
    let n = {
        let inner = read(text);
        inner.iter().filter(|b| **b != 0).count()
    };
    // Blok je završen pre čekanja, i niz sa njim.
    ready(()).await;
    n
}

pub fn run(text: &str) -> String {
    let a = wide(text);
    let b = slim(text);
    // Nijedno telo nije ni počelo, a veličina je već poznata.
    let big = size_of_val(&a);
    let small = size_of_val(&b);
    format!("{big} {small}")
}
