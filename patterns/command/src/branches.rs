/// Tabla je 8 × 4 polja, gore levo je (0, 0).
const LAST: (i32, i32) = (7, 3);

/// Robot i njegova istorija. Pamti se šta je pritisnuto, kao tekst.
#[derive(Default)]
pub struct Robot<'a> {
    at: (i32, i32),
    painted: Vec<(i32, i32)>,
    done: Vec<&'a str>,
    undone: Vec<&'a str>,
}

/// „desno 5“ daje („desno“, 5), a „oboji“ daje („oboji“, 1).
fn split(text: &str) -> (&str, i32) {
    let (name, n) = text.split_once(' ').unwrap_or((text, "1"));
    (name, n.parse().unwrap_or(1))
}

impl<'a> Robot<'a> {
    pub fn press(&mut self, text: &'a str) {
        match text {
            "vrati" => {
                if let Some(last) = self.done.pop() {
                    self.reverse(last);
                    self.undone.push(last);
                }
            }
            "ponovi" => {
                if let Some(next) = self.undone.pop() {
                    self.apply(next);
                    self.done.push(next);
                }
            }
            _ => {
                self.apply(text);
                self.done.push(text);
                // Posle nove radnje stara budućnost više ne važi.
                self.undone.clear();
            }
        }
    }

    /// Prvi spisak radnji: kako se izvršavaju.
    fn apply(&mut self, text: &str) {
        let (name, n) = split(text);
        match name {
            "desno" => self.at.0 = (self.at.0 + n).min(LAST.0),
            "levo" => self.at.0 = (self.at.0 - n).max(0),
            "dole" => self.at.1 = (self.at.1 + n).min(LAST.1),
            "gore" => self.at.1 = (self.at.1 - n).max(0),
            "oboji" if !self.painted.contains(&self.at) => {
                self.painted.push(self.at);
            }
            _ => {}
        }
    }

    /// Drugi spisak istih radnji: suprotna radnja, istim brojem.
    fn reverse(&mut self, text: &str) {
        let (name, n) = split(text);
        match name {
            "desno" => self.at.0 = (self.at.0 - n).max(0),
            "levo" => self.at.0 = (self.at.0 + n).min(LAST.0),
            "dole" => self.at.1 = (self.at.1 - n).max(0),
            "gore" => self.at.1 = (self.at.1 + n).min(LAST.1),
            "oboji" => self.painted.retain(|&p| p != self.at),
            _ => {}
        }
    }
}

pub fn run(program: &[&str]) -> String {
    let mut robot = Robot::default();
    for text in program {
        robot.press(text);
    }
    let (x, y) = robot.at;
    format!("({x},{y}) obojeno {}", robot.painted.len())
}
