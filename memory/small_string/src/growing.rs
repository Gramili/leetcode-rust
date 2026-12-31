pub fn run(text: &str) -> String {
    let mut s = Small::new(text);
    s.push_str("@primer.test");
    let moved = matches!(s, Small::Heap(_));
    format!("{} {moved}", s.as_str())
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

    pub fn as_str(&self) -> &str {
        match self {
            Small::Inline { len, buf } => {
                let used = &buf[..*len as usize];
                // Ulazi samo ceo &str, pa su bajtovi uvek ispravni.
                std::str::from_utf8(used).expect("ispravan UTF-8")
            }
            Small::Heap(h) => h,
        }
    }

    pub fn push_str(&mut self, more: &str) {
        match self {
            Small::Heap(h) => h.push_str(more),
            Small::Inline { len, buf } => {
                let old = *len as usize;
                let new = old + more.len();
                if new <= 15 {
                    buf[old..new].copy_from_slice(more.as_bytes());
                    *len = new as u8;
                } else {
                    // Ne staje: sve prelazi na heap, i tu ostaje.
                    let mut out = String::with_capacity(new);
                    out.push_str(self.as_str());
                    out.push_str(more);
                    *self = Small::Heap(out);
                }
            }
        }
    }
}
