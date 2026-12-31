pub struct Folder {
    pub name: String,
    pub size: u32,
    pub children: Vec<Folder>,
}

struct Walk<'a> {
    total: u32,
    limit: u32,
    /// Folder kod kog je granica pređena.
    over: Option<&'a str>,
}

/// Kod kog foldera zbir pređe granicu. POGREŠNO: ne staje svuda.
pub fn first_over(root: &Folder, limit: u32) -> Option<&str> {
    let mut state = Walk {
        total: 0,
        limit,
        over: None,
    };
    walk(root, &mut state);
    state.over
}

fn walk<'a>(folder: &'a Folder, state: &mut Walk<'a>) {
    state.total += folder.size;
    if state.total > state.limit {
        state.over = Some(&folder.name);
        // Izlazi se samo iz ovog poziva, a ne iz celog obilaska.
        return;
    }
    for child in &folder.children {
        walk(child, state);
    }
}
