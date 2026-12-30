//! Red poslova: komanda koja ne uspe vraća se na kraj reda, a posle
//! tri pokušaja ide na spisak neuspelih.
use std::collections::VecDeque;

/// Receiver: spoljni svet. Pošta proradi tek posle dva pokušaja.
#[derive(Default)]
struct World {
    mail_tries: u32,
}

/// Command: posao koji sme da ne uspe.
trait Job {
    fn name(&self) -> &str;
    fn execute(&self, world: &mut World) -> Result<(), String>;
}

struct SendMail {
    to: &'static str,
}

impl Job for SendMail {
    fn name(&self) -> &str {
        self.to
    }
    fn execute(&self, world: &mut World) -> Result<(), String> {
        world.mail_tries += 1;
        if world.mail_tries < 3 {
            return Err("pošta ne odgovara".to_string());
        }
        Ok(())
    }
}

struct Resize {
    file: &'static str,
}

impl Job for Resize {
    fn name(&self) -> &str {
        self.file
    }
    fn execute(&self, _world: &mut World) -> Result<(), String> {
        // Ovo neće uspeti nijednom, koliko god se ponavljalo.
        if !self.file.ends_with(".png") {
            return Err("nije slika".to_string());
        }
        Ok(())
    }
}

/// Invoker: zna za red i broj pokušaja, a ne i šta koji posao radi.
#[derive(Default)]
struct Queue {
    waiting: VecDeque<(Box<dyn Job>, u32)>,
    failed: Vec<String>,
}

impl Queue {
    fn push(&mut self, job: impl Job + 'static) {
        self.waiting.push_back((Box::new(job), 1));
    }

    fn run(&mut self, world: &mut World) {
        while let Some((job, attempt)) = self.waiting.pop_front() {
            match job.execute(world) {
                Ok(()) => println!("{} uspeo iz {attempt}.", job.name()),
                // Isti objekat ide ponovo u red: nosi sve što mu treba.
                Err(_) if attempt < 3 => {
                    self.waiting.push_back((job, attempt + 1));
                }
                Err(e) => self.failed.push(format!("{}: {e}", job.name())),
            }
        }
    }
}

fn main() {
    let mut queue = Queue::default();
    queue.push(SendMail { to: "ana" });
    queue.push(Resize { file: "logo.png" });
    queue.push(Resize { file: "cv.pdf" });
    queue.run(&mut World::default());
    println!("neuspeli: {:?}", queue.failed);
}
