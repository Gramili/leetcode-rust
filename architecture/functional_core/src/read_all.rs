/// Baza, kartica i služba koja zna ko plaća na vreme.
pub struct World {
    pub debt: u32,
    pub late: u32,
    pub charged: u32,
    pub reads: usize,
}

impl World {
    pub fn read_debt(&mut self) -> u32 {
        self.reads += 1;
        self.debt
    }

    pub fn read_late(&mut self) -> u32 {
        self.reads += 1;
        self.late
    }
}

/// Šta treba uraditi. Samo podatak: ništa se još nije desilo.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Decision {
    Approve { on_debt: u32 },
    Advance { now: u32, on_debt: u32 },
    Refuse,
}

/// Pravilo: svi podaci uđu odjednom, odluka izađe.
pub fn decide(amount: u32, debt: u32, late: u32) -> Decision {
    if amount <= 1000 || debt + amount <= 5000 {
        Decision::Approve { on_debt: amount }
    } else if late == 0 {
        let now = amount / 2;
        Decision::Advance {
            now,
            on_debt: amount - now,
        }
    } else {
        Decision::Refuse
    }
}

/// Ljuska čita sve što bi pravilu moglo da zatreba.
fn ask(amount: u32, world: &mut World) -> Decision {
    let debt = world.read_debt();
    let late = world.read_late();
    decide(amount, debt, late)
}

fn text(decision: Decision) -> String {
    match decision {
        Decision::Approve { .. } => "odobreno".to_string(),
        Decision::Advance { now, .. } => format!("avans {now}"),
        Decision::Refuse => "odbijeno".to_string(),
    }
}

/// Pregled: odluka se samo prikaže.
pub fn preview(amount: u32, world: &mut World) -> String {
    text(ask(amount, world))
}

/// Potvrda: ista odluka, ali se i izvrši.
pub fn order(amount: u32, world: &mut World) -> String {
    let decision = ask(amount, world);
    match decision {
        Decision::Approve { on_debt } => world.debt += on_debt,
        Decision::Advance { now, on_debt } => {
            world.charged += now;
            world.debt += on_debt;
        }
        Decision::Refuse => {}
    }
    text(decision)
}
