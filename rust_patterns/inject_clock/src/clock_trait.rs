use std::time::{Duration, SystemTime};

/// Jedino što prijavi treba od sveta: koliko je sati.
pub trait Clock {
    fn now(&self) -> SystemTime;
}

/// Pravi sat, za program u radu.
pub struct SystemClock;

impl Clock for SystemClock {
    fn now(&self) -> SystemTime {
        SystemTime::now()
    }
}

#[derive(Debug, PartialEq)]
pub enum Answer {
    Accepted,
    Wrong { left: Duration },
    Expired,
}

/// Prijava koja sama čeka unose, pa joj sat treba više puta.
pub struct Login<C> {
    clock: C,
    digits: u32,
    until: SystemTime,
}

impl<C: Clock> Login<C> {
    pub fn start(clock: C, draw: u32, life: Duration) -> Login<C> {
        let until = clock.now() + life;
        let digits = 1000 + draw % 9000;
        Login {
            clock,
            digits,
            until,
        }
    }

    /// Uzima unose dok ne stigne tačan ili dok rok ne prođe.
    pub fn run(&self, typed: impl Iterator<Item = u32>) -> Vec<Answer> {
        let mut answers = Vec::new();
        for typed in typed {
            // Čekanje na unos je trajalo, pa se sat čita ponovo: jednom
            // po unosu, i to posle čekanja.
            let now = self.clock.now();
            let Ok(left) = self.until.duration_since(now) else {
                answers.push(Answer::Expired);
                break;
            };
            if typed == self.digits {
                answers.push(Answer::Accepted);
                break;
            }
            answers.push(Answer::Wrong { left });
        }
        answers
    }
}
