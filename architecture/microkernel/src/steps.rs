/// Svi dodaci koje program ima. Redosled ovde je redosled rada.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Step {
    Clock,
    Cut,
    Sign,
}

impl Step {
    /// Ime iz podešavanja; `None` ako takvog dodatka nema.
    pub fn parse(name: &str) -> Option<Step> {
        match name {
            "sat" => Some(Step::Clock),
            "skrati" => Some(Step::Cut),
            "potpis" => Some(Step::Sign),
            _ => None,
        }
    }

    /// `None` znači da dodatak sa ovim tekstom ne ume ništa.
    fn apply(self, text: &str) -> Option<String> {
        match self {
            Step::Clock => {
                let Some((head, hour)) = text.rsplit_once(" u ") else {
                    return Some(text.to_string());
                };
                let hour: u32 = hour.parse().ok()?;
                Some(format!("{head} u {hour}:00"))
            }
            Step::Cut => Some(text.chars().take(30).collect()),
            Step::Sign => Some(format!("{text} - Salon Iva")),
        }
    }
}

/// Poruka spremna za slanje, i imena dodataka koji nisu radili.
pub type Sent<'a> = (String, Vec<&'a str>);

/// Uradi uključene korake, uvek istim redom.
pub fn send<'a>(text: &str, installed: &[&'a str]) -> Sent<'a> {
    let (mut steps, mut out) = (Vec::new(), Vec::new());
    for &name in installed {
        match Step::parse(name) {
            Some(step) => steps.push((step, name)),
            None => out.push(name),
        }
    }
    // Poredi se prvo `Step`, dakle po mestu u spisku na vrhu.
    steps.sort_unstable();

    let mut text = text.to_string();
    for (step, name) in steps {
        match step.apply(&text) {
            Some(next) => text = next,
            None => out.push(name),
        }
    }
    (text, out)
}
