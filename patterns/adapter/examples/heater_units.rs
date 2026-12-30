//! Grejač u celim °F iza interfejsa u °C: prevod u oba smera nije bez
//! gubitka.

/// Target: program radi u desetim delovima stepena Celzijusa.
trait Thermostat {
    fn set_target(&mut self, tenths: i32) -> i32;
    fn current(&self) -> i32;
}

/// Adaptee: uređaj prima i javlja samo cele stepene Farenhajta.
struct Heater {
    target: i32,
    now: i32,
}

impl Heater {
    fn program_fahrenheit(&mut self, degrees: i32) {
        self.target = degrees;
    }
    /// Jedan korak grejanja, dok se cilj ne dostigne.
    fn tick(&mut self) {
        self.now += (self.target - self.now).signum();
    }
}

/// Adapter: prevodi i pitanje i odgovor.
struct Celsius {
    heater: Heater,
}

/// Deljenje sa zaokruživanjem na najbliži broj, za brojeve od nule.
fn round_div(a: i32, b: i32) -> i32 {
    (a + b / 2) / b
}

fn to_celsius(fahrenheit: i32) -> i32 {
    round_div((fahrenheit - 32) * 50, 9)
}

impl Thermostat for Celsius {
    /// Vraća cilj koji je uređaj stvarno prihvatio.
    fn set_target(&mut self, tenths: i32) -> i32 {
        let degrees = round_div(tenths * 9, 50) + 32;
        self.heater.program_fahrenheit(degrees);
        to_celsius(degrees)
    }
    fn current(&self) -> i32 {
        to_celsius(self.heater.now)
    }
}

fn main() {
    let heater = Heater {
        target: 68,
        now: 68,
    };
    let mut room = Celsius { heater };
    println!("sada: {}", room.current());

    let wanted = 215;
    let accepted = room.set_target(wanted);
    println!("traženo {wanted}, prihvaćeno {accepted}");

    // Uređaj radi dok ne stigne do svog cilja.
    for _ in 0..5 {
        room.heater.tick();
    }
    println!("posle grejanja: {}", room.current());
    println!("jednako traženom: {}", room.current() == wanted);
    println!("jednako prihvaćenom: {}", room.current() == accepted);
}
