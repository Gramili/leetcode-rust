//! Sažimanje bloka: strategija se bira prema samim podacima, a njena
//! oznaka se upisuje, jer čitalac mora da zna čime da raspakuje.

/// Strategy: dva posla koja idu zajedno, pakovanje i raspakivanje.
trait Codec {
    fn tag(&self) -> u8;
    fn pack(&self, data: &[u8]) -> Vec<u8>;
    fn unpack(&self, data: &[u8]) -> Vec<u8>;
}

/// ConcreteStrategy: ništa ne sažima, ali nikad ni ne pokvari.
struct Plain;

impl Codec for Plain {
    fn tag(&self) -> u8 {
        b'P'
    }
    fn pack(&self, data: &[u8]) -> Vec<u8> {
        data.to_vec()
    }
    fn unpack(&self, data: &[u8]) -> Vec<u8> {
        data.to_vec()
    }
}

/// ConcreteStrategy: niz istih bajtova postaje par (broj, bajt).
struct Runs;

impl Codec for Runs {
    fn tag(&self) -> u8 {
        b'R'
    }
    fn pack(&self, data: &[u8]) -> Vec<u8> {
        let mut out = Vec::new();
        for run in data.chunk_by(|a, b| a == b) {
            // Broj staje u jedan bajt, pa se dug niz deli.
            for part in run.chunks(255) {
                out.extend([part.len() as u8, part[0]]);
            }
        }
        out
    }
    fn unpack(&self, data: &[u8]) -> Vec<u8> {
        let pairs = data.chunks_exact(2);
        pairs.flat_map(|p| vec![p[1]; p[0] as usize]).collect()
    }
}

/// Sve poznate strategije, na jednom mestu.
const CODECS: [&dyn Codec; 2] = [&Plain, &Runs];

/// Context pri upisu: proba svaku i zadrži najkraći rezultat.
fn write_block(data: &[u8]) -> Vec<u8> {
    let packed = CODECS.iter().map(|c| (c.tag(), c.pack(data)));
    let best = packed.min_by_key(|(_, body)| body.len());
    let (tag, body) = best.unwrap_or((b'P', Vec::new()));
    [vec![tag], body].concat()
}

/// Context pri čitanju: ne bira, nego sluša oznaku iz bloka.
fn read_block(block: &[u8]) -> Option<Vec<u8>> {
    let (tag, body) = block.split_first()?;
    let codec = CODECS.iter().find(|c| c.tag() == *tag)?;
    Some(codec.unpack(body))
}

fn main() {
    for text in ["aaaaaaaabbbb", "abcd"] {
        let block = write_block(text.as_bytes());
        let same = read_block(&block).as_deref() == Some(text.as_bytes());
        let (tag, size) = (block[0] as char, block.len());
        println!("{text}: {tag}, {size} B, vraćeno isto: {same}");
    }
    println!("nepoznata oznaka: {:?}", read_block(b"Zabc"));
}
