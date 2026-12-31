use std::collections::BTreeMap;

/// Kome je udarac namenjen i koliko života skida.
#[derive(Clone)]
pub struct Hit {
    pub target: String,
    pub power: u32,
}

/// Figura na tabli. Ona koja se odmara nema udarac.
#[derive(Clone)]
pub struct Unit {
    pub life: u32,
    pub hit: Option<Hit>,
}

pub type Board = BTreeMap<String, Unit>;

/// Primeni udarac. `false` znači da mete više nema na tabli.
fn strike(board: &mut Board, hit: &Hit) -> bool {
    let Some(unit) = board.get_mut(&hit.target) else {
        return false;
    };
    if unit.life > hit.power {
        unit.life -= hit.power;
    } else {
        board.remove(&hit.target);
    }
    true
}

/// Jedna runda. Vraća broj udaraca u prazno.
pub fn round(board: &mut Board) -> u32 {
    // Prvi prolaz samo čita. Tabla je ista za sve.
    let units = board.values();
    let hits: Vec<Hit> = units.filter_map(|u| u.hit.clone()).collect();
    // Drugi prolaz samo menja. Ko koga udara, više se ne pita.
    let mut missed = 0;
    for hit in &hits {
        if !strike(board, hit) {
            missed += 1;
        }
    }
    missed
}
