//! Command (GoF, Behavioral): robot na tabli, sa poništavanjem i
//! ponavljanjem. Bez obrasca, sa komandama kao objektima, i sa nalogom i
//! tragom kao podacima.

pub mod branches;
pub mod command;
pub mod data;

#[cfg(test)]
mod tests {
    use super::{branches, command, data};

    /// Primer sa stranice: zid pojede deo koraka, a grane vraćaju ceo.
    #[test]
    fn page_example() {
        let program = [
            "desno 5", "oboji", "desno 5", "oboji", "vrati", "vrati", "dole 2",
        ];
        assert_eq!(command::run(&program), "(5,2) obojeno 1");
        assert_eq!(data::run(&program), "(5,2) obojeno 1");
        assert_eq!(branches::run(&program), "(2,2) obojeno 1");
    }

    /// Isto polje dvaput: poništavanje drugog bojenja ne sme da skine prvo.
    #[test]
    fn second_paint_changes_nothing() {
        let program = ["oboji", "oboji", "vrati"];
        assert_eq!(command::run(&program), "(0,0) obojeno 1");
        assert_eq!(data::run(&program), "(0,0) obojeno 1");
        assert_eq!(branches::run(&program), "(0,0) obojeno 0");
    }

    #[test]
    fn empty_history_and_lost_future() {
        for run in [branches::run, command::run, data::run] {
            assert_eq!(run(&[]), "(0,0) obojeno 0");
            assert_eq!(run(&["vrati", "ponovi"]), "(0,0) obojeno 0");
            assert_eq!(run(&["desno 2", "vrati", "ponovi"]), "(2,0) obojeno 0");
            // Nova radnja posle vraćanja briše ono što bi se ponovilo.
            assert_eq!(
                run(&["desno 2", "vrati", "dole", "ponovi"]),
                "(0,1) obojeno 0"
            );
        }
    }

    /// Svi programi od pet radnji: objekti i podaci se uvek slažu, a
    /// „sve poništi“ uvek vraća početak.
    #[test]
    fn command_agrees_with_data() {
        let names = ["desno 5", "levo 2", "dole 2", "oboji", "vrati", "ponovi"];
        for code in 0..6usize.pow(5) {
            let mut program: Vec<&str> = (0..5).map(|i| names[code / 6usize.pow(i) % 6]).collect();
            assert_eq!(command::run(&program), data::run(&program), "{program:?}");
            program.extend(["vrati"; 5]);
            assert_eq!(command::run(&program), "(0,0) obojeno 0", "{program:?}");
        }
    }

    /// Nova komanda sa strane: istorija je prima bez ijedne izmene.
    #[test]
    fn foreign_macro_command() {
        use command::{Command, Panel, Robot};
        struct Teleport((i32, i32));
        impl Command for Teleport {
            fn execute(&mut self, robot: &mut Robot) {
                std::mem::swap(&mut self.0, &mut robot.at);
            }
            fn undo(&mut self, robot: &mut Robot) {
                self.execute(robot);
            }
        }
        /// Više komandi kao jedna: poništava se od poslednje ka prvoj.
        struct Macro(Vec<Box<dyn Command>>);
        impl Command for Macro {
            fn execute(&mut self, robot: &mut Robot) {
                self.0.iter_mut().for_each(|c| c.execute(robot));
            }
            fn undo(&mut self, robot: &mut Robot) {
                self.0.iter_mut().rev().for_each(|c| c.undo(robot));
            }
        }
        let mut panel = Panel::default();
        panel.run(Box::new(Macro(vec![
            Box::new(Teleport((3, 3))),
            Box::new(Teleport((6, 1))),
        ])));
        assert_eq!(panel.robot.at, (6, 1));
        panel.undo();
        assert_eq!(panel.robot.at, (0, 0));
        panel.redo();
        assert_eq!(panel.robot.at, (6, 1));
    }

    /// Nalog je podatak: isti program može da se sačuva i pusti na drugom robotu.
    #[test]
    fn commands_can_be_stored() {
        let saved: Vec<data::Command> = ["desno 2", "oboji", "čudno"]
            .iter()
            .filter_map(|t| data::Command::parse(t))
            .collect();
        assert_eq!(saved, [data::Command::Move(2, 0), data::Command::Paint]);
        let mut other = data::Robot {
            at: (4, 3),
            ..Default::default()
        };
        for c in saved {
            other.apply(c);
        }
        assert_eq!((other.at, other.painted), ((6, 3), vec![(6, 3)]));
    }
}
