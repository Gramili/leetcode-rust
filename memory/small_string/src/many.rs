pub fn run(text: &str) -> String {
    let list = vec![Small::new(text), Small::new("tri"), Small::new("niz")];
    let mut total = 0;
    for s in &list {
        total += s.byte_len();
    }
    format!("bajtova: {total}")
}

pub enum Small {
    // Do 15 bajtova: slova su ovde, u samoj vrednosti.
    Inline { len: u8, buf: [u8; 15] },
    Heap(String),
}

impl Small {
    pub fn new(text: &str) -> Small {
        let n = text.len();
        if n > 15 {
            return Small::Heap(String::from(text));
        }
        let mut buf = [0; 15];
        buf[..n].copy_from_slice(text.as_bytes());
        Small::Inline { len: n as u8, buf }
    }

    pub fn byte_len(&self) -> usize {
        match self {
            Small::Inline { len, .. } => *len as usize,
            Small::Heap(h) => h.len(),
        }
    }
}
