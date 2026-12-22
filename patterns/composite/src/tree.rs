/// Stablo kao jedan tip sa dva oblika. Spisak oblika je zatvoren.
#[derive(Clone, Debug, PartialEq)]
pub enum Node {
    File { name: String, size: u32 },
    Folder { name: String, children: Vec<Node> },
}

impl Node {
    pub fn size(&self) -> u32 {
        match self {
            // List: odgovor je upisan u njemu.
            Node::File { size, .. } => *size,
            Node::Folder { children, .. } => {
                // Folder: ista funkcija za svako dete, pa zbir.
                children.iter().map(Node::size).sum()
            }
        }
    }

    /// Druga operacija nad istim stablom: najveći fajl, ako ga ima.
    pub fn largest(&self) -> Option<(&str, u32)> {
        match self {
            Node::File { name, size } => Some((name, *size)),
            Node::Folder { children, .. } => children
                .iter()
                .filter_map(Node::largest)
                .max_by_key(|&(_, kilobytes)| kilobytes),
        }
    }
}
