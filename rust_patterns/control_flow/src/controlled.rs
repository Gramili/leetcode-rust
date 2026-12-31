use std::ops::ControlFlow;

pub struct Folder {
    pub name: String,
    pub size: u32,
    pub children: Vec<Folder>,
}

/// Kod kog foldera zbir pređe granicu; None ako sve staje.
pub fn first_over(root: &Folder, limit: u32) -> Option<&str> {
    add(root, 0, limit).break_value()
}

/// Break nosi ime foldera i prekida sve, a Continue zbir do sada.
fn add(folder: &Folder, before: u32, limit: u32) -> ControlFlow<&str, u32> {
    let total = before + folder.size;
    if total > limit {
        return ControlFlow::Break(&folder.name);
    }
    // try_fold staje na prvom Break i vraća baš njega.
    let mut children = folder.children.iter();
    children.try_fold(total, |sum, child| add(child, sum, limit))
}
