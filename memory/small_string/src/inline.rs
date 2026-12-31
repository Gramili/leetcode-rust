pub fn run(text: &str) -> String {
    let s = Small::new(text);
    let here = size_of_val(&s);
    let there = match &s {
        Small::Inline { .. } => 0,
        Small::Heap(h) => h.capacity(),
    };
    format!("{}: {here} + {there}", s.as_str())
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
}
