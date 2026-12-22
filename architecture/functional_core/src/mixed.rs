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

/// Kupovina na odloženo. Pravilo čita kad mu zatreba i odmah upisuje.
pub fn order(amount: u32, world: &mut World) -> String {
    if amount > 1000 {
        let debt = world.read_debt();
        if debt + amount > 5000 {
            if world.read_late() > 0 {
                return "odbijeno".to_string();
            }
            // Preko granice: pola odmah sa kartice, pola na dug.
            let now = amount / 2;
            world.charged += now;
            world.debt += amount - now;
            return format!("avans {now}");
        }
    }
    world.debt += amount;
    "odobreno".to_string()
}

/// Korpa prikazuje uslove pre potvrde. Pravilo već postoji, pa ga zove.
pub fn preview(amount: u32, world: &mut World) -> String {
    order(amount, world)
}
