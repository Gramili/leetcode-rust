pub struct Folder {
    pub name: String,
    pub size: u32,
    pub children: Vec<Folder>,
}

/// Nije greška, nego odgovor: folder kod kog je granica pređena.
struct Over<'a>(&'a str);

/// Kod kog foldera zbir pređe granicu; None ako sve staje.
pub fn first_over(root: &Folder, limit: u32) -> Option<&str> {
    // Naopako: Err je ono što se tražilo, a Ok znači da toga nema.
    match add(root, 0, limit) {
        Err(Over(name)) => Some(name),
        Ok(_) => None,
    }
}

fn add(folder: &Folder, before: u32, limit: u32) -> Result<u32, Over<'_>> {
    let mut total = before + folder.size;
    if total > limit {
        return Err(Over(&folder.name));
    }
    for child in &folder.children {
        // Upitnik prekida i ovu petlju, i svaku iznad nje.
        total = add(child, total, limit)?;
    }
    Ok(total)
}
