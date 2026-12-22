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

// ---- jezgro: ništa ne čita i ništa ne menja ----

/// Šta treba uraditi. Samo podatak: ništa se još nije desilo.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Decision {
    Approve { on_debt: u32 },
    Advance { now: u32, on_debt: u32 },
    Refuse,
}

/// Šta je do sada pročitano.
#[derive(Clone, Copy, Default)]
pub struct Known {
    pub debt: Option<u32>,
    pub late: Option<u32>,
}

/// Pravilo ili zna odgovor, ili kaže koji mu podatak fali.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Step {
    NeedDebt,
    NeedLate,
    Done(Decision),
}

/// Kreće uvek od početka, sa onim što se do sada zna.
pub fn decide(amount: u32, known: Known) -> Step {
    let approve = Step::Done(Decision::Approve { on_debt: amount });
    if amount <= 1000 {
        return approve;
    }
    let Some(debt) = known.debt else {
        return Step::NeedDebt;
    };
    if debt + amount <= 5000 {
        return approve;
    }
    let Some(late) = known.late else {
        return Step::NeedLate;
    };
    if late > 0 {
        return Step::Done(Decision::Refuse);
    }
    // Preko granice: pola odmah sa kartice, pola na dug.
    let now = amount / 2;
    Step::Done(Decision::Advance {
        now,
        on_debt: amount - now,
    })
}

// ---- ljuska: čita i izvršava, a ne odlučuje ----

/// Donosi podatke, jedan po jedan, dok pravilo ne kaže da je gotovo.
fn ask(amount: u32, world: &mut World) -> Decision {
    let mut known = Known::default();
    loop {
        match decide(amount, known) {
            Step::NeedDebt => known.debt = Some(world.read_debt()),
            Step::NeedLate => known.late = Some(world.read_late()),
            Step::Done(decision) => return decision,
        }
    }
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
    execute(decision, world);
    text(decision)
}

/// Jedino mesto koje menja svet. Nema nijedan uslov iz pravila.
fn execute(decision: Decision, world: &mut World) {
    match decision {
        Decision::Approve { on_debt } => world.debt += on_debt,
        Decision::Advance { now, on_debt } => {
            world.charged += now;
            world.debt += on_debt;
        }
        Decision::Refuse => {}
    }
}
