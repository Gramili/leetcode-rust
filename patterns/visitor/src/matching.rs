/// Sve vrste delova su na jednom spisku koji prevodilac zna.
pub enum Block {
    Heading(String),
    Paragraph(String),
    Quote(String),
    Image(String),
    Group(Vec<Block>),
}

fn count(text: &str) -> usize {
    text.split_whitespace().count()
}

/// Operacija je obična funkcija. Namerno nema grane `_`.
pub fn words(block: &Block) -> usize {
    use Block::{Group, Heading, Image, Paragraph, Quote};
    match block {
        Heading(t) | Paragraph(t) | Quote(t) => count(t),
        Image(_) => 0,
        Group(items) => items.iter().map(words).sum(),
    }
}

pub fn markdown(block: &Block) -> Vec<String> {
    match block {
        Block::Heading(text) => vec![format!("# {text}")],
        Block::Paragraph(text) => vec![text.clone()],
        Block::Quote(text) => vec![format!("> {text}")],
        Block::Image(text) => vec![format!("![{text}]")],
        Block::Group(items) => items.iter().flat_map(markdown).collect(),
    }
}
