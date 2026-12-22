//! Znak za izuzetak: `/;` je kraj teksta, a kosa crta iz teksta se udvoji.

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn encode(&self, strs: Vec<String>) -> String {
        let mut out = String::new();
        for text in &strs {
            for c in text.chars() {
                // obična kosa crta se piše dvaput
                if c == '/' {
                    out.push('/');
                }
                out.push(c);
            }
            // jedna crta i tačka-zarez: to iz teksta ne može da nastane
            out.push_str("/;");
        }
        out
    }

    pub fn decode(&self, s: String) -> Vec<String> {
        let mut out = Vec::new();
        let mut text = String::new();
        let mut chars = s.chars();
        while let Some(c) = chars.next() {
            if c != '/' {
                text.push(c);
            } else if chars.next() == Some('/') {
                // dve crte: jedna prava iz teksta
                text.push('/');
            } else {
                // crta i još nešto: kraj; u `text` ostaje prazan String
                out.push(std::mem::take(&mut text));
            }
        }
        out
    }
}
