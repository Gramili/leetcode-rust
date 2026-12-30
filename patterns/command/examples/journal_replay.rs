//! Dnevnik komandi: stanje se ne čuva, nego se posle pada dobije ponovnim
//! puštanjem zapisanih komandi.

/// Command kao podatak: može da se zapiše u red teksta i pročita nazad.
#[derive(Debug, PartialEq)]
enum Command {
    Deposit(u32),
    Withdraw(u32),
    /// Kurs je u komandi. Pri puštanju bi današnji kurs dao drugi iznos.
    Exchange {
        euros: u32,
        rate: u32,
    },
}

impl Command {
    fn to_line(&self) -> String {
        match self {
            Command::Deposit(n) => format!("uplata {n}"),
            Command::Withdraw(n) => format!("isplata {n}"),
            Command::Exchange { euros, rate } => {
                format!("menjačnica {euros} {rate}")
            }
        }
    }

    /// `None` za red koji je pri padu ostao upisan samo do pola.
    fn from_line(line: &str) -> Option<Command> {
        let words: Vec<&str> = line.split(' ').collect();
        match words[..] {
            ["uplata", n] => Some(Command::Deposit(n.parse().ok()?)),
            ["isplata", n] => Some(Command::Withdraw(n.parse().ok()?)),
            ["menjačnica", e, r] => Some(Command::Exchange {
                euros: e.parse().ok()?,
                rate: r.parse().ok()?,
            }),
            _ => None,
        }
    }
}

/// Receiver: račun. Ne zna da postoji dnevnik.
#[derive(Default)]
struct Account {
    balance: u32,
}

impl Account {
    fn apply(&mut self, command: &Command) {
        match command {
            Command::Deposit(n) => self.balance += n,
            Command::Withdraw(n) => {
                self.balance = self.balance.saturating_sub(*n);
            }
            Command::Exchange { euros, rate } => {
                let dinars = euros * rate;
                self.balance += dinars;
            }
        }
    }
}

fn main() {
    let mut journal = String::new();
    let mut account = Account::default();
    for command in [
        Command::Deposit(1000),
        Command::Exchange {
            euros: 10,
            rate: 117,
        },
        Command::Withdraw(300),
    ] {
        // Prvo zapis, pa izmena: posle pada se ne izgubi ništa urađeno.
        journal += &(command.to_line() + "\n");
        account.apply(&command);
    }
    println!("pre pada: {}", account.balance);

    journal += "menjačnica 5"; // struja nestane usred upisa
    let mut restored = Account::default();
    for line in journal.lines() {
        match Command::from_line(line) {
            Some(command) => restored.apply(&command),
            None => println!("preskočen red: {line}"),
        }
    }
    println!("posle pada: {}", restored.balance);
}
