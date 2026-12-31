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
    let names: Vec<String> = board.keys().cloned().collect();
    let mut missed = 0;
    for name in &names {
        // Figura se čita tek sada, posle udaraca onih ispred nje.
        let Some(unit) = board.get(name) else {
            continue;
        };
        let Some(hit) = unit.hit.clone() else {
            continue;
        };
        if !strike(board, &hit) {
            missed += 1;
        }
    }
    missed
}
