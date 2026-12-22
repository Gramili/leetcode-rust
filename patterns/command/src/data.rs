/// Robot na tabli 8 × 4, gore levo je (0, 0).
#[derive(Default)]
pub struct Robot {
    pub at: (i32, i32),
    pub painted: Vec<(i32, i32)>,
}

/// Nalog: šta je traženo. Običan podatak, kopira se i upoređuje.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Command {
    Move(i32, i32),
    Paint,
}

/// Trag: šta se stvarno dogodilo. Dovoljan je za poništavanje.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Change {
    MovedFrom((i32, i32)),
    Painted,
    Nothing,
}

impl Command {
    pub fn parse(text: &str) -> Option<Command> {
        let (name, n) = text.split_once(' ').unwrap_or((text, "1"));
        let n: i32 = n.parse().ok()?;
        Some(match name {
            "desno" => Command::Move(n, 0),
            "levo" => Command::Move(-n, 0),
            "dole" => Command::Move(0, n),
            "gore" => Command::Move(0, -n),
            "oboji" => Command::Paint,
            _ => return None,
        })
    }
}

impl Robot {
    /// Izvrši nalog i vrati trag o tome šta je promenjeno.
    pub fn apply(&mut self, command: Command) -> Change {
        match command {
            Command::Move(dx, dy) => {
                let from = self.at;
                let (x, y) = (from.0 + dx, from.1 + dy);
                self.at = (x.clamp(0, 7), y.clamp(0, 3));
                Change::MovedFrom(from)
            }
            Command::Paint if self.painted.contains(&self.at) => {
                // Već obojeno: nema šta ni da se poništi.
                Change::Nothing
            }
            Command::Paint => {
                self.painted.push(self.at);
                Change::Painted
            }
        }
    }

    /// Poništavanje gleda samo trag, a nalog mu ne treba.
    pub fn revert(&mut self, change: Change) {
        match change {
            Change::MovedFrom(from) => self.at = from,
            Change::Painted => {
                self.painted.pop();
            }
            Change::Nothing => {}
        }
    }
}

pub fn run(program: &[&str]) -> String {
    let mut robot = Robot::default();
    let mut done: Vec<(Command, Change)> = Vec::new();
    let mut undone: Vec<Command> = Vec::new();
    for &text in program {
        if text == "vrati" {
            if let Some((command, change)) = done.pop() {
                robot.revert(change);
                // Za ponavljanje je dovoljan nalog; trag nastaje nov.
                undone.push(command);
            }
        } else if text == "ponovi" {
            if let Some(next) = undone.pop() {
                let change = robot.apply(next);
                done.push((next, change));
            }
        } else if let Some(command) = Command::parse(text) {
            done.push((command, robot.apply(command)));
            undone.clear();
        }
    }
    let (x, y) = robot.at;
    format!("({x},{y}) obojeno {}", robot.painted.len())
}
