//! Nivoi u igri: factory method sa početnom izvedbom, koju nivo menja
//! samo ako mu treba nešto drugo.

/// Product: protivnik.
trait Enemy {
    fn name(&self) -> &str;
    fn power(&self) -> u32;
}

struct Walker;
impl Enemy for Walker {
    fn name(&self) -> &str {
        "hodač"
    }
    fn power(&self) -> u32 {
        1
    }
}

struct Guard {
    armor: u32,
}
impl Enemy for Guard {
    fn name(&self) -> &str {
        "čuvar"
    }
    fn power(&self) -> u32 {
        4 + self.armor
    }
}

/// Creator: nivo.
trait Level {
    fn waves(&self) -> u32;

    /// Factory method sa početnom izvedbom: običan protivnik.
    fn enemy(&self, _wave: u32) -> Box<dyn Enemy> {
        Box::new(Walker)
    }

    /// Tok nivoa, isti za sve: talas po talas, i ukupna snaga.
    fn play(&self) -> String {
        let mut names = Vec::new();
        let mut total = 0;
        for wave in 1..=self.waves() {
            let enemy = self.enemy(wave);
            total += enemy.power();
            names.push(enemy.name().to_string());
        }
        format!("{}; snaga {total}", names.join(", "))
    }
}

/// Šuma ne piše `enemy`, pa važi početna izvedba.
struct Forest;
impl Level for Forest {
    fn waves(&self) -> u32 {
        2
    }
}

/// Zamak menja samo poslednji talas.
struct Castle;
impl Level for Castle {
    fn waves(&self) -> u32 {
        3
    }
    fn enemy(&self, wave: u32) -> Box<dyn Enemy> {
        if wave == self.waves() {
            Box::new(Guard { armor: wave })
        } else {
            Box::new(Walker)
        }
    }
}

fn main() {
    println!("šuma: {}", Forest.play());
    println!("zamak: {}", Castle.play());
}
