pub struct File {
    pub name: String,
    pub size: u32,
}

/// Fajlovi i podfolderi su dve različite stvari, pa i dva spiska.
pub struct Folder {
    pub name: String,
    pub files: Vec<File>,
    pub folders: Vec<Folder>,
}

/// Zbir za ceo projekat: fajlovi ovde, pa fajlovi u podfolderima.
pub fn total_size(root: &Folder) -> u32 {
    let mut sum = 0;
    for file in &root.files {
        sum += file.size;
    }
    for folder in &root.folders {
        // Folder nema svoju veličinu, pa se mora ući i sabrati ručno.
        for file in &folder.files {
            sum += file.size;
        }
        // `folder.folders` ovde niko ne gleda. Kad je pisano, dublje
        // od ovoga nije ni bilo.
    }
    sum
}
