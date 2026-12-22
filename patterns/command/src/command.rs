/// Receiver: robot na tabli 8 × 4. Za komande i istoriju ne zna.
#[derive(Default)]
pub struct Robot {
    pub at: (i32, i32),
    pub painted: Vec<(i32, i32)>,
}

/// Command: radnja koja ume da se izvrši i da se poništi.
pub trait Command {
    fn execute(&mut self, robot: &mut Robot);
    fn undo(&mut self, robot: &mut Robot);
}

/// ConcreteCommand: pomeraj. Uz nalog nosi i mesto polaska.
struct Move {
    by: (i32, i32),
    from: (i32, i32),
}

impl Command for Move {
    fn execute(&mut self, robot: &mut Robot) {
        // Pamti se pre izmene, jer posle zida razlika nije ceo korak.
        self.from = robot.at;
        robot.at = (
            (robot.at.0 + self.by.0).clamp(0, 7),
            (robot.at.1 + self.by.1).clamp(0, 3),
        );
    }

    fn undo(&mut self, robot: &mut Robot) {
        robot.at = self.from;
    }
}

/// ConcreteCommand: bojenje. Pamti da li je boja stvarno nova.
struct Paint {
    fresh: bool,
}

impl Command for Paint {
    fn execute(&mut self, robot: &mut Robot) {
        self.fresh = !robot.painted.contains(&robot.at);
        if self.fresh {
            robot.painted.push(robot.at);
        }
    }

    fn undo(&mut self, robot: &mut Robot) {
        if !self.fresh {
            return;
        }
        // Svoja boja je poslednja dodata: sve posle je poništeno.
        robot.painted.pop();
    }
}

/// Client: od teksta pravi komandu. Jedino mesto sa spiskom radnji.
fn parse(text: &str) -> Option<Box<dyn Command>> {
    let (name, n) = text.split_once(' ').unwrap_or((text, "1"));
    let n: i32 = n.parse().ok()?;
    let by = match name {
        "desno" => (n, 0),
        "levo" => (-n, 0),
        "dole" => (0, n),
        "gore" => (0, -n),
        "oboji" => return Some(Box::new(Paint { fresh: false })),
        _ => return None,
    };
    Some(Box::new(Move { by, from: (0, 0) }))
}

/// Invoker: drži istoriju, a nijednu radnju ne zna po imenu.
#[derive(Default)]
pub struct Panel {
    pub robot: Robot,
    done: Vec<Box<dyn Command>>,
    undone: Vec<Box<dyn Command>>,
}

impl Panel {
    pub fn run(&mut self, mut command: Box<dyn Command>) {
        command.execute(&mut self.robot);
        self.done.push(command);
        // Posle nove radnje stara budućnost više ne važi.
        self.undone.clear();
    }

    pub fn undo(&mut self) {
        if let Some(mut last) = self.done.pop() {
            last.undo(&mut self.robot);
            self.undone.push(last);
        }
    }

    pub fn redo(&mut self) {
        if let Some(mut next) = self.undone.pop() {
            next.execute(&mut self.robot);
            self.done.push(next);
        }
    }
}

pub fn run(program: &[&str]) -> String {
    let mut panel = Panel::default();
    for &text in program {
        match text {
            "vrati" => panel.undo(),
            "ponovi" => panel.redo(),
            _ => {
                if let Some(command) = parse(text) {
                    panel.run(command);
                }
            }
        }
    }
    let Robot {
        at: (x, y),
        painted,
    } = &panel.robot;
    format!("({x},{y}) obojeno {}", painted.len())
}
